import { gunzipSync } from 'node:zlib';
import {
  ListObjectsV2Command,
  GetObjectCommand,
  GetBucketVersioningCommand,
  GetBucketEncryptionCommand,
  GetPublicAccessBlockCommand,
} from '@aws-sdk/client-s3';
import {
  GetMetricDataCommand,
  DescribeAlarmsCommand,
} from '@aws-sdk/client-cloudwatch';
import { GetDistributionCommand } from '@aws-sdk/client-cloudfront';
import {
  s3Client,
  s3CloudWatchClient,
  usEast1CloudWatchClient,
  cloudFrontClient,
} from './awsClients.mjs';

const RANGE_CONFIG = {
  '1h': { seconds: 3600, period: 60 },
  '24h': { seconds: 86400, period: 300 },
  '7d': { seconds: 604800, period: 3600 },
  '30d': { seconds: 2592000, period: 21600 },
};

async function safeSection(fn) {
  try {
    return { status: 'ok', data: await fn(), error: null };
  } catch (err) {
    return { status: 'error', data: null, error: err?.message || 'Unknown AWS error' };
  }
}

async function probeWebsite(domainName) {
  if (!domainName) {
    return { status: 'unconfigured', error: 'CLOUDFRONT_DOMAIN is not set.' };
  }
  const url = `https://${domainName}/`;
  const startedAt = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'CampusConnect-Observability-Probe/1.0' },
    });
    await res.arrayBuffer();
    const latencyMs = Date.now() - startedAt;
    return {
      url,
      ok: res.ok,
      httpStatus: res.status,
      latencyMs,
      xCache: res.headers.get('x-cache') || null,
      cfPop: res.headers.get('x-amz-cf-pop') || null,
      cfId: res.headers.get('x-amz-cf-id') || null,
      contentType: res.headers.get('content-type') || null,
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    return {
      url,
      ok: false,
      httpStatus: null,
      latencyMs: Date.now() - startedAt,
      error: err?.message || 'Probe failed',
      checkedAt: new Date().toISOString(),
    };
  }
}

async function listAllObjects(bucketName, prefix = undefined, maxObjects = 1000) {
  const objects = [];
  let continuationToken;
  let totalBytes = 0;
  let truncated = false;

  do {
    const resp = await s3Client.send(
      new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: prefix,
        ContinuationToken: continuationToken,
        MaxKeys: Math.min(1000, maxObjects - objects.length),
      }),
    );

    for (const item of resp.Contents || []) {
      const size = item.Size || 0;
      totalBytes += size;
      objects.push({
        key: item.Key,
        size,
        lastModified: item.LastModified ? item.LastModified.toISOString() : null,
        storageClass: item.StorageClass || 'STANDARD',
      });
    }

    if (objects.length >= maxObjects && resp.IsTruncated) {
      truncated = true;
      break;
    }
    continuationToken = resp.IsTruncated ? resp.NextContinuationToken : undefined;
  } while (continuationToken);

  objects.sort((a, b) => (b.lastModified || '').localeCompare(a.lastModified || ''));
  return {
    objectCount: objects.length,
    totalBytes,
    truncated,
    objects,
  };
}

async function getBucketSecurityPosture(bucketName) {
  const [versioning, encryption, publicAccess] = await Promise.all([
    safeSection(() => s3Client.send(new GetBucketVersioningCommand({ Bucket: bucketName }))),
    safeSection(() => s3Client.send(new GetBucketEncryptionCommand({ Bucket: bucketName }))),
    safeSection(() => s3Client.send(new GetPublicAccessBlockCommand({ Bucket: bucketName }))),
  ]);

  const encRules = encryption.data?.ServerSideEncryptionConfiguration?.Rules || [];
  const sseAlgorithm = encRules[0]?.ApplyServerSideEncryptionByDefault?.SSEAlgorithm || null;
  const pab = publicAccess.data?.PublicAccessBlockConfiguration || {};

  return {
    versioningStatus: versioning.data?.Status || 'Disabled',
    sseAlgorithm,
    publicAccessBlocked: Boolean(
      pab.BlockPublicAcls &&
        pab.IgnorePublicAcls &&
        pab.BlockPublicPolicy &&
        pab.RestrictPublicBuckets,
    ),
  };
}

async function getS3CloudWatchStorage(bucketName) {
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - 3 * 86400 * 1000);

  const resp = await s3CloudWatchClient.send(
    new GetMetricDataCommand({
      StartTime: startTime,
      EndTime: endTime,
      MetricDataQueries: [
        {
          Id: 'bucketSizeBytes',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/S3',
              MetricName: 'BucketSizeBytes',
              Dimensions: [
                { Name: 'BucketName', Value: bucketName },
                { Name: 'StorageType', Value: 'StandardStorage' },
              ],
            },
            Period: 86400,
            Stat: 'Average',
          },
        },
        {
          Id: 'numberOfObjects',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/S3',
              MetricName: 'NumberOfObjects',
              Dimensions: [
                { Name: 'BucketName', Value: bucketName },
                { Name: 'StorageType', Value: 'AllStorageTypes' },
              ],
            },
            Period: 86400,
            Stat: 'Average',
          },
        },
      ],
    }),
  );

  const byId = Object.fromEntries((resp.MetricDataResults || []).map((r) => [r.Id, r]));
  const latestVal = (id) => {
    const vals = byId[id]?.Values || [];
    return vals.length > 0 ? vals[0] : null;
  };

  return {
    dailyReportedBytes: latestVal('bucketSizeBytes'),
    dailyReportedObjects: latestVal('numberOfObjects'),
    note: 'AWS/S3 CloudWatch storage metrics update once per day; live list counts are exact.',
  };
}

async function parseRecentCloudFrontLogs(logsBucket, environment) {
  const prefix = `${environment}/`;
  const list = await listAllObjects(logsBucket, prefix, 1000);
  const recentFiles = list.objects.filter((o) => o.key.endsWith('.gz')).slice(0, 5);

  const cacheOutcomes = {};
  const statusBuckets = { '2xx': 0, '3xx': 0, '4xx': 0, '5xx': 0 };
  const pathCounts = new Map();
  let parsedRequests = 0;

  for (const file of recentFiles) {
    const obj = await s3Client.send(
      new GetObjectCommand({ Bucket: logsBucket, Key: file.key }),
    );
    const compressed = Buffer.from(await obj.Body.transformToByteArray());
    const text = gunzipSync(compressed).toString('utf-8');
    let fields = [];

    for (const rawLine of text.split('\n')) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith('#Fields:')) {
        fields = line.slice('#Fields:'.length).trim().split(/\s+/);
        continue;
      }
      if (line.startsWith('#') || fields.length === 0) continue;

      const cols = line.split('\t');
      const idx = (name) => fields.indexOf(name);
      const statusStr = cols[idx('sc-status')];
      const stem = cols[idx('cs-uri-stem')] || '/';
      const edgeResult = cols[idx('x-edge-result-type')] || 'Unknown';

      parsedRequests += 1;
      cacheOutcomes[edgeResult] = (cacheOutcomes[edgeResult] || 0) + 1;

      const code = Number(statusStr);
      if (code >= 200 && code < 300) statusBuckets['2xx'] += 1;
      else if (code >= 300 && code < 400) statusBuckets['3xx'] += 1;
      else if (code >= 400 && code < 500) statusBuckets['4xx'] += 1;
      else if (code >= 500) statusBuckets['5xx'] += 1;

      pathCounts.set(stem, (pathCounts.get(stem) || 0) + 1);
    }
  }

  const topPaths = [...pathCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([path, count]) => ({ path, count }));

  return {
    logBucket: logsBucket,
    totalLogFiles: list.objectCount,
    totalLogBytes: list.totalBytes,
    sampledFiles: recentFiles.length,
    parsedRequests,
    cacheOutcomes,
    statusBuckets,
    topPaths,
  };
}

async function getCloudFrontMetrics(distributionId, rangeKey) {
  const cfg = RANGE_CONFIG[rangeKey] || RANGE_CONFIG['24h'];
  const endTime = new Date();
  const startTime = new Date(endTime.getTime() - cfg.seconds * 1000);

  const dimensions = [
    { Name: 'DistributionId', Value: distributionId },
    { Name: 'Region', Value: 'Global' },
  ];

  const metricDefs = [
    { id: 'requests', name: 'Requests', stat: 'Sum' },
    { id: 'bytesDownloaded', name: 'BytesDownloaded', stat: 'Sum' },
    { id: 'bytesUploaded', name: 'BytesUploaded', stat: 'Sum' },
    { id: 'totalErrorRate', name: 'TotalErrorRate', stat: 'Average' },
    { id: 'errorRate4xx', name: '4xxErrorRate', stat: 'Average' },
    { id: 'errorRate5xx', name: '5xxErrorRate', stat: 'Average' },
  ];

  const resp = await usEast1CloudWatchClient.send(
    new GetMetricDataCommand({
      StartTime: startTime,
      EndTime: endTime,
      ScanBy: 'TimestampAscending',
      MetricDataQueries: metricDefs.map((m) => ({
        Id: m.id,
        MetricStat: {
          Metric: {
            Namespace: 'AWS/CloudFront',
            MetricName: m.name,
            Dimensions: dimensions,
          },
          Period: cfg.period,
          Stat: m.stat,
        },
      })),
    }),
  );

  const byTimestamp = new Map();
  for (const result of resp.MetricDataResults || []) {
    const timestamps = result.Timestamps || [];
    const values = result.Values || [];
    for (let i = 0; i < timestamps.length; i += 1) {
      const iso = timestamps[i].toISOString();
      if (!byTimestamp.has(iso)) {
        byTimestamp.set(iso, {
          timestamp: iso,
          requests: 0,
          bytesDownloaded: 0,
          bytesUploaded: 0,
          totalErrorRate: 0,
          errorRate4xx: 0,
          errorRate5xx: 0,
        });
      }
      byTimestamp.get(iso)[result.Id] = values[i] ?? 0;
    }
  }

  const datapoints = [...byTimestamp.values()].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp),
  );

  const sumField = (field) => datapoints.reduce((acc, d) => acc + (d[field] || 0), 0);
  const avgField = (field) => {
    const active = datapoints.filter((d) => d.requests > 0 || d[field] > 0);
    if (active.length === 0) return 0;
    return active.reduce((acc, d) => acc + (d[field] || 0), 0) / active.length;
  };

  return {
    range: rangeKey in RANGE_CONFIG ? rangeKey : '24h',
    periodSeconds: cfg.period,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
    totals: {
      requests: Math.round(sumField('requests')),
      bytesDownloaded: Math.round(sumField('bytesDownloaded')),
      bytesUploaded: Math.round(sumField('bytesUploaded')),
      avgTotalErrorRate: Number(avgField('totalErrorRate').toFixed(3)),
      avg4xxErrorRate: Number(avgField('errorRate4xx').toFixed(3)),
      avg5xxErrorRate: Number(avgField('errorRate5xx').toFixed(3)),
    },
    datapoints,
  };
}

async function getDistributionInfo(distributionId) {
  const resp = await cloudFrontClient.send(
    new GetDistributionCommand({ Id: distributionId }),
  );
  const dist = resp.Distribution;
  const cfg = dist?.DistributionConfig;
  return {
    id: dist?.Id || distributionId,
    status: dist?.Status || 'Unknown',
    domainName: dist?.DomainName || null,
    enabled: Boolean(cfg?.Enabled),
    priceClass: cfg?.PriceClass || null,
    httpVersion: cfg?.HttpVersion || null,
    lastModifiedTime: dist?.LastModifiedTime ? dist.LastModifiedTime.toISOString() : null,
  };
}

async function getAlarms(alarmPrefix) {
  const resp = await usEast1CloudWatchClient.send(
    new DescribeAlarmsCommand({
      AlarmNamePrefix: alarmPrefix,
    }),
  );
  return (resp.MetricAlarms || []).map((a) => ({
    name: a.AlarmName,
    state: a.StateValue,
    reason: a.StateReason,
    metricName: a.MetricName,
    namespace: a.Namespace,
    threshold: a.Threshold,
    comparisonOperator: a.ComparisonOperator,
    updatedAt: a.StateUpdatedTimestamp ? a.StateUpdatedTimestamp.toISOString() : null,
  }));
}

export async function handleMonitoringRequest(range = '24h') {
  const siteBucket = process.env.SITE_BUCKET_NAME;
  const logsBucket = process.env.LOGS_BUCKET_NAME || '';
  const distributionId = process.env.CLOUDFRONT_DISTRIBUTION_ID;
  const cloudfrontDomain = process.env.CLOUDFRONT_DOMAIN;
  const projectName = process.env.PROJECT_NAME || 'campusconnect';
  const environment = process.env.ENVIRONMENT || 'prod';

  const [
    probe,
    distribution,
    cfMetrics,
    s3Objects,
    s3Posture,
    s3CloudWatch,
    accessLogs,
    alarms,
  ] = await Promise.all([
    probeWebsite(cloudfrontDomain),
    safeSection(() => getDistributionInfo(distributionId)),
    safeSection(() => getCloudFrontMetrics(distributionId, range)),
    safeSection(() => listAllObjects(siteBucket, undefined, 500)),
    safeSection(() => getBucketSecurityPosture(siteBucket)),
    safeSection(() => getS3CloudWatchStorage(siteBucket)),
    logsBucket ? safeSection(() => parseRecentCloudFrontLogs(logsBucket, environment)) : Promise.resolve(null),
    safeSection(() => getAlarms(`${projectName}-${environment}-`)),
  ]);

  return {
    generatedAt: new Date().toISOString(),
    environment,
    projectName,
    websiteProbe: probe,
    cloudfront: {
      distribution: distribution.data,
      distributionError: distribution.error,
      metrics: cfMetrics.data,
      metricsError: cfMetrics.error,
      accessLogs: accessLogs?.data || null,
      accessLogsError: accessLogs?.error || null,
    },
    s3: {
      bucketName: siteBucket,
      live: s3Objects.data,
      liveError: s3Objects.error,
      security: s3Posture.data,
      securityError: s3Posture.error,
      cloudWatchStorage: s3CloudWatch.data,
      cloudWatchStorageError: s3CloudWatch.error,
    },
    alarms: alarms.data || [],
    alarmsError: alarms.error,
  };
}
