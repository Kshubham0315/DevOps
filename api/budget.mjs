import { timingSafeEqual } from 'node:crypto';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { GetMetricDataCommand } from '@aws-sdk/client-cloudwatch';
import { GetCostAndUsageCommand } from '@aws-sdk/client-cost-explorer';
import { DescribeBudgetsCommand } from '@aws-sdk/client-budgets';
import {
  s3Client,
  usEast1CloudWatchClient,
  costExplorerClient,
  budgetsClient,
} from './awsClients.mjs';

const COST_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache to avoid $0.01/request CE charges on reloads.
const memoryCostCache = new Map();

export function isAuthorizedAdmin(authHeader) {
  const expected = process.env.ADMIN_ACCESS_TOKEN || '';
  if (!expected || !authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const provided = authHeader.slice('Bearer '.length).trim();
  const a = Buffer.from(provided, 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function getDateWindow(rangeKey) {
  const now = new Date();
  const tomorrow = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));

  let start;
  if (rangeKey === '30d') {
    start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 29));
  } else {
    start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  }

  const fmt = (d) => d.toISOString().slice(0, 10);
  return {
    range: rangeKey === '30d' ? '30d' : 'mtd',
    startDate: fmt(start),
    endDateExclusive: fmt(tomorrow),
    startTime: start,
    endTime: now,
  };
}

async function readCostCache(cacheKey) {
  const mem = memoryCostCache.get(cacheKey);
  if (mem && Date.now() - mem.cachedAtMs < COST_CACHE_TTL_MS) {
    return { ...mem.payload, fromCache: true };
  }

  const cacheBucket = process.env.OBS_CACHE_BUCKET_NAME;
  if (!cacheBucket) return null;

  try {
    const resp = await s3Client.send(
      new GetObjectCommand({ Bucket: cacheBucket, Key: `cost-cache/${cacheKey}.json` }),
    );
    const parsed = JSON.parse(await resp.Body.transformToString('utf-8'));
    if (Date.now() - parsed.cachedAtMs < COST_CACHE_TTL_MS) {
      memoryCostCache.set(cacheKey, parsed);
      return { ...parsed.payload, fromCache: true };
    }
  } catch {
    // Cache miss or expired; proceed to live Cost Explorer call.
  }
  return null;
}

async function writeCostCache(cacheKey, payload) {
  const entry = { cachedAtMs: Date.now(), payload };
  memoryCostCache.set(cacheKey, entry);

  const cacheBucket = process.env.OBS_CACHE_BUCKET_NAME;
  if (!cacheBucket) return;

  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: cacheBucket,
        Key: `cost-cache/${cacheKey}.json`,
        Body: JSON.stringify(entry),
        ContentType: 'application/json',
      }),
    );
  } catch {
    // Non-fatal cache write error.
  }
}

async function fetchCostExplorerData(windowInfo, forceRefresh) {
  const cacheKey = `${process.env.ENVIRONMENT || 'prod'}-${windowInfo.range}-${windowInfo.startDate}-${windowInfo.endDateExclusive}`;
  if (!forceRefresh) {
    const cached = await readCostCache(cacheKey);
    if (cached) return cached;
  }

  const resp = await costExplorerClient.send(
    new GetCostAndUsageCommand({
      TimePeriod: {
        Start: windowInfo.startDate,
        End: windowInfo.endDateExclusive,
      },
      Granularity: 'DAILY',
      Metrics: ['UnblendedCost'],
      GroupBy: [{ Type: 'DIMENSION', Key: 'SERVICE' }],
    }),
  );

  const serviceTotals = new Map();
  const daily = [];
  let totalCostUSD = 0;

  for (const period of resp.ResultsByTime || []) {
    const date = period.TimePeriod?.Start;
    let dayTotal = 0;
    const dayServices = {};

    for (const group of period.Groups || []) {
      const serviceName = group.Keys?.[0] || 'Other';
      const amount = Number(group.Metrics?.UnblendedCost?.Amount || 0);
      dayTotal += amount;
      totalCostUSD += amount;
      serviceTotals.set(serviceName, (serviceTotals.get(serviceName) || 0) + amount);
      if (amount > 0) {
        dayServices[serviceName] = Number(amount.toFixed(6));
      }
    }

    daily.push({
      date,
      costUSD: Number(dayTotal.toFixed(6)),
      services: dayServices,
    });
  }

  const services = [...serviceTotals.entries()]
    .map(([service, costUSD]) => ({
      service,
      costUSD: Number(costUSD.toFixed(6)),
    }))
    .sort((a, b) => b.costUSD - a.costUSD);

  const payload = {
    fetchedAt: new Date().toISOString(),
    fromCache: false,
    totalCostUSD: Number(totalCostUSD.toFixed(6)),
    services,
    daily,
  };

  await writeCostCache(cacheKey, payload);
  return payload;
}

async function fetchDailyCloudFrontUsage(distributionId, windowInfo) {
  const resp = await usEast1CloudWatchClient.send(
    new GetMetricDataCommand({
      StartTime: windowInfo.startTime,
      EndTime: windowInfo.endTime,
      ScanBy: 'TimestampAscending',
      MetricDataQueries: [
        {
          Id: 'requests',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/CloudFront',
              MetricName: 'Requests',
              Dimensions: [
                { Name: 'DistributionId', Value: distributionId },
                { Name: 'Region', Value: 'Global' },
              ],
            },
            Period: 86400,
            Stat: 'Sum',
          },
        },
        {
          Id: 'bytesDownloaded',
          MetricStat: {
            Metric: {
              Namespace: 'AWS/CloudFront',
              MetricName: 'BytesDownloaded',
              Dimensions: [
                { Name: 'DistributionId', Value: distributionId },
                { Name: 'Region', Value: 'Global' },
              ],
            },
            Period: 86400,
            Stat: 'Sum',
          },
        },
      ],
    }),
  );

  const dailyUsage = new Map();
  for (const res of resp.MetricDataResults || []) {
    const timestamps = res.Timestamps || [];
    const values = res.Values || [];
    for (let i = 0; i < timestamps.length; i += 1) {
      const date = timestamps[i].toISOString().slice(0, 10);
      if (!dailyUsage.has(date)) {
        dailyUsage.set(date, { date, requests: 0, bytesDownloaded: 0 });
      }
      dailyUsage.get(date)[res.Id] += values[i] || 0;
    }
  }

  let totalRequests = 0;
  let totalBytesDownloaded = 0;
  for (const item of dailyUsage.values()) {
    totalRequests += item.requests;
    totalBytesDownloaded += item.bytesDownloaded;
  }

  return {
    totalRequests: Math.round(totalRequests),
    totalBytesDownloaded: Math.round(totalBytesDownloaded),
    dailyUsage,
  };
}

async function fetchAwsBudgets(accountId, preferredBudgetName) {
  const resp = await budgetsClient.send(
    new DescribeBudgetsCommand({ AccountId: accountId }),
  );
  const budgets = (resp.Budgets || []).map((b) => {
    const limitUSD = Number(b.BudgetLimit?.Amount || 0);
    const actualSpendUSD = Number(b.CalculatedSpend?.ActualSpend?.Amount || 0);
    const forecastedSpendUSD = Number(b.CalculatedSpend?.ForecastedSpend?.Amount || 0);
    return {
      name: b.BudgetName,
      budgetType: b.BudgetType,
      timeUnit: b.TimeUnit,
      limitUSD,
      actualSpendUSD,
      forecastedSpendUSD,
      percentUsed: limitUSD > 0 ? Number(((actualSpendUSD / limitUSD) * 100).toFixed(2)) : 0,
      isProjectBudget: b.BudgetName === preferredBudgetName,
    };
  });

  const projectBudget = budgets.find((b) => b.isProjectBudget) || budgets[0] || null;
  return { projectBudget, allBudgets: budgets };
}

export async function handleBudgetRequest(range = 'mtd', forceRefresh = false) {
  const windowInfo = getDateWindow(range);
  const distributionId = process.env.CLOUDFRONT_DISTRIBUTION_ID;
  const accountId = process.env.AWS_ACCOUNT_ID;
  const projectName = process.env.PROJECT_NAME || 'campusconnect';
  const environment = process.env.ENVIRONMENT || 'prod';
  const budgetName = `${projectName}-${environment}-monthly-budget`;

  const [costResult, usageResult, budgetsResult] = await Promise.allSettled([
    fetchCostExplorerData(windowInfo, forceRefresh),
    fetchDailyCloudFrontUsage(distributionId, windowInfo),
    fetchAwsBudgets(accountId, budgetName),
  ]);

  const costData = costResult.status === 'fulfilled' ? costResult.value : null;
  const costError = costResult.status === 'rejected' ? costResult.reason?.message : null;

  const usageData = usageResult.status === 'fulfilled'
    ? usageResult.value
    : { totalRequests: 0, totalBytesDownloaded: 0, dailyUsage: new Map() };
  const usageError = usageResult.status === 'rejected' ? usageResult.reason?.message : null;

  const budgetsData = budgetsResult.status === 'fulfilled' ? budgetsResult.value : null;
  const budgetsError = budgetsResult.status === 'rejected' ? budgetsResult.reason?.message : null;

  const totalCostUSD = costData?.totalCostUSD ?? null;
  const totalRequests = usageData.totalRequests;
  const totalGB = usageData.totalBytesDownloaded / (1024 ** 3);

  const findServiceCost = (needle) =>
    (costData?.services || [])
      .filter((s) => s.service.toLowerCase().includes(needle))
      .reduce((acc, s) => acc + s.costUSD, 0);

  const cloudfrontCostUSD = costData ? Number(findServiceCost('cloudfront').toFixed(6)) : null;
  const s3CostUSD = costData ? Number(findServiceCost('simple storage service').toFixed(6)) : null;

  const costPerRequestUSD =
    totalCostUSD !== null && totalRequests > 0
      ? Number((totalCostUSD / totalRequests).toFixed(10))
      : null;

  const cloudfrontCostPerRequestUSD =
    cloudfrontCostUSD !== null && totalRequests > 0
      ? Number((cloudfrontCostUSD / totalRequests).toFixed(10))
      : null;

  const costPer10kRequestsUSD =
    costPerRequestUSD !== null ? Number((costPerRequestUSD * 10000).toFixed(6)) : null;

  const costPerGBUSD =
    totalCostUSD !== null && totalGB > 0 ? Number((totalCostUSD / totalGB).toFixed(6)) : null;

  // Join daily billing and daily CloudFront requests into a single breakdown table.
  const allDates = new Set([
    ...(costData?.daily || []).map((d) => d.date),
    ...usageData.dailyUsage.keys(),
  ]);
  const costByDate = new Map((costData?.daily || []).map((d) => [d.date, d]));

  const dailyBreakdown = [...allDates]
    .sort()
    .map((date) => {
      const c = costByDate.get(date);
      const u = usageData.dailyUsage.get(date);
      const reqs = Math.round(u?.requests || 0);
      const dayCost = c ? c.costUSD : null;
      return {
        date,
        requests: reqs,
        bytesDownloaded: Math.round(u?.bytesDownloaded || 0),
        costUSD: dayCost,
        costPerRequestUSD:
          dayCost !== null && reqs > 0 ? Number((dayCost / reqs).toFixed(10)) : null,
      };
    });

  return {
    generatedAt: new Date().toISOString(),
    environment,
    range: windowInfo.range,
    startDate: windowInfo.startDate,
    endDateExclusive: windowInfo.endDateExclusive,
    costPerRequest: {
      totalCostUSD,
      cloudfrontCostUSD,
      s3CostUSD,
      totalRequests,
      totalBytesDownloaded: usageData.totalBytesDownloaded,
      costPerRequestUSD,
      cloudfrontCostPerRequestUSD,
      costPer10kRequestsUSD,
      costPerGBUSD,
    },
    costExplorer: {
      status: costData ? 'ok' : 'unavailable',
      error: costError,
      fetchedAt: costData?.fetchedAt || null,
      fromCache: costData?.fromCache || false,
      services: costData?.services || [],
    },
    usageError,
    budgets: budgetsData,
    budgetsError,
    dailyBreakdown,
  };
}
