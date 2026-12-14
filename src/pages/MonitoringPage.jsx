import React, { useState, useEffect, useCallback } from 'react';
import {
  Activity,
  Cloud,
  Database,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Globe,
} from 'lucide-react';
import { StatsCard } from '../components/StatsCard';
import { LoadingState } from '../components/StateFeedback';
import { TimeSeriesChart } from '../components/TimeSeriesChart';
import { formatBytes, formatNumber, formatTimestamp } from '../utils/formatters';
import './ObservabilityPages.css';

const RANGES = [
  { key: '1h', label: '1 Hour' },
  { key: '24h', label: '24 Hours' },
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
];

function alarmBadgeClass(state) {
  if (state === 'OK') return 'badge badge--success';
  if (state === 'ALARM') return 'badge badge--danger';
  return 'badge badge--warning';
}

export function MonitoringPage() {
  const [range, setRange] = useState('24h');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = 'Live Monitoring | CampusConnect';
  }, []);

  const fetchMonitoring = useCallback(async (selectedRange, signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/monitoring?range=${encodeURIComponent(selectedRange)}`, {
        signal,
        headers: { Accept: 'application/json' },
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Observability API (/api/monitoring) is not deployed on this CloudFront distribution yet. Run terraform apply to enable the /api/* backend.',
        );
      }
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || `Request failed with HTTP ${res.status}`);
      }
      setData(body);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to load monitoring telemetry.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchMonitoring(range, controller.signal);
    return () => controller.abort();
  }, [range, fetchMonitoring]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const id = setInterval(() => {
      fetchMonitoring(range);
    }, 30000);
    return () => clearInterval(id);
  }, [autoRefresh, range, fetchMonitoring]);

  const probe = data?.websiteProbe;
  const dist = data?.cloudfront?.distribution;
  const metrics = data?.cloudfront?.metrics;
  const accessLogs = data?.cloudfront?.accessLogs;
  const s3Live = data?.s3?.live;
  const s3Sec = data?.s3?.security;
  const s3Cw = data?.s3?.cloudWatchStorage;
  const alarms = data?.alarms || [];

  const chartPoints = (metrics?.datapoints || []).map((d) => ({
    label: formatTimestamp(d.timestamp),
    requests: d.requests,
    totalErrorRate: d.totalErrorRate,
  }));

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Activity size={14} aria-hidden="true" />
            Live AWS Observability
          </div>
          <h1 className="page-header__title">S3 &amp; Website Monitoring</h1>
          <p className="page-header__subtitle">
            Real-time telemetry from Amazon CloudWatch, CloudFront, S3, and live website health
            probes — no synthetic or hardcoded metrics.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="obs-toolbar">
            <div className="obs-toolbar__group" role="group" aria-label="Time window">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  className={`btn btn--sm ${range === r.key ? 'btn--primary' : 'btn--secondary'}`}
                  aria-pressed={range === r.key}
                  onClick={() => setRange(r.key)}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="obs-toolbar__group">
              <button
                type="button"
                className={`btn btn--sm ${autoRefresh ? 'btn--navy' : 'btn--secondary'}`}
                aria-pressed={autoRefresh}
                onClick={() => setAutoRefresh((prev) => !prev)}
              >
                Auto-refresh (30s): {autoRefresh ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => fetchMonitoring(range)}
                disabled={loading}
              >
                <RefreshCw size={14} aria-hidden="true" />
                Refresh
              </button>
              {data?.generatedAt && (
                <span className="obs-meta">Updated {formatTimestamp(data.generatedAt)}</span>
              )}
            </div>
          </div>

          {error && (
            <div className="obs-alert obs-alert--error" role="alert">
              <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Monitoring API unavailable:</strong> {error}
              </div>
            </div>
          )}

          {loading && !data ? (
            <LoadingState count={4} />
          ) : (
            data && (
              <>
                <div className="grid-4" style={{ marginBottom: 'var(--space-8)' }}>
                  <StatsCard
                    icon={Globe}
                    value={probe?.ok ? `${probe.httpStatus} OK` : probe?.httpStatus || 'Down'}
                    label="Live Website Probe"
                    detail={
                      probe?.latencyMs !== undefined
                        ? `${probe.latencyMs} ms • ${probe.xCache || 'CloudFront'}`
                        : probe?.error || 'Probe pending'
                    }
                  />
                  <StatsCard
                    icon={Cloud}
                    value={formatNumber(metrics?.totals?.requests ?? 0)}
                    label={`CloudFront Requests (${range})`}
                    detail={`4xx: ${metrics?.totals?.avg4xxErrorRate ?? 0}% • 5xx: ${
                      metrics?.totals?.avg5xxErrorRate ?? 0
                    }%`}
                  />
                  <StatsCard
                    icon={Activity}
                    value={formatBytes(metrics?.totals?.bytesDownloaded ?? 0)}
                    label={`Bandwidth Served (${range})`}
                    detail={`Uploaded: ${formatBytes(metrics?.totals?.bytesUploaded ?? 0)}`}
                  />
                  <StatsCard
                    icon={Database}
                    value={s3Live ? `${formatNumber(s3Live.objectCount)} objs` : '—'}
                    label="S3 Site Bucket (Live)"
                    detail={s3Live ? formatBytes(s3Live.totalBytes) : data.s3?.liveError || ''}
                  />
                </div>

                {/* Website & CloudFront section */}
                <div className="grid-2" style={{ marginBottom: 'var(--space-8)' }}>
                  <div className="card">
                    <div className="obs-panel__header">
                      <h2 className="obs-panel__title">Website &amp; CloudFront Health</h2>
                      <span
                        className={`badge ${
                          dist?.status === 'Deployed' ? 'badge--success' : 'badge--warning'
                        }`}
                      >
                        {dist?.status || 'Unknown'}
                      </span>
                    </div>

                    <div className="obs-kv-list">
                      <div className="obs-kv">
                        <span className="obs-kv__label">Distribution ID</span>
                        <span className="obs-kv__value obs-table__mono">{dist?.id || '—'}</span>
                      </div>
                      <div className="obs-kv">
                        <span className="obs-kv__label">Edge Domain</span>
                        <span className="obs-kv__value obs-table__mono">
                          {dist?.domainName || '—'}
                        </span>
                      </div>
                      <div className="obs-kv">
                        <span className="obs-kv__label">Live Latency &amp; PoP</span>
                        <span className="obs-kv__value">
                          {probe?.latencyMs ?? '—'} ms ({probe?.cfPop || '—'})
                        </span>
                      </div>
                      <div className="obs-kv">
                        <span className="obs-kv__label">Cache Status (x-cache)</span>
                        <span className="obs-kv__value">{probe?.xCache || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="card">
                    <div className="obs-panel__header">
                      <h2 className="obs-panel__title">CloudFront Traffic ({range})</h2>
                      <span className="badge badge--purple">AWS/CloudWatch</span>
                    </div>
                    {data.cloudfront?.metricsError ? (
                      <div className="obs-alert obs-alert--warning" role="status">
                        {data.cloudfront.metricsError}
                      </div>
                    ) : (
                      <TimeSeriesChart
                        title="CloudFront requests over time"
                        caption={`Requests per ${Math.round((metrics?.periodSeconds || 300) / 60)}m bucket`}
                        data={chartPoints}
                        valueKey="requests"
                        formatValue={(v) => formatNumber(Math.round(v))}
                      />
                    )}
                  </div>
                </div>

                {/* Error rate chart + CloudWatch Alarms */}
                <div className="grid-2" style={{ marginBottom: 'var(--space-8)' }}>
                  <div className="card">
                    <div className="obs-panel__header">
                      <h2 className="obs-panel__title">Error Rate Trend (%)</h2>
                      <span className="badge badge--navy">
                        Avg Total: {metrics?.totals?.avgTotalErrorRate ?? 0}%
                      </span>
                    </div>
                    <TimeSeriesChart
                      title="CloudFront total error rate percentage"
                      caption="Percentage of 4xx + 5xx responses"
                      data={chartPoints}
                      valueKey="totalErrorRate"
                      color="#dc2626"
                      formatValue={(v) => `${Number(v).toFixed(2)}%`}
                    />
                  </div>

                  <div className="card">
                    <div className="obs-panel__header">
                      <h2 className="obs-panel__title">CloudWatch Alarms</h2>
                      <span className="badge badge--info">{alarms.length} Active Rules</span>
                    </div>
                    {alarms.length === 0 ? (
                      <p className="obs-meta">
                        No CloudWatch alarms matched prefix ({data.alarmsError || 'none configured'}).
                      </p>
                    ) : (
                      <ul style={{ display: 'grid', gap: 'var(--space-3)' }}>
                        {alarms.map((alarm) => (
                          <li
                            key={alarm.name}
                            className="obs-kv"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 'var(--space-3)',
                            }}
                          >
                            <div>
                              <div className="obs-kv__value obs-table__mono">{alarm.name}</div>
                              <div className="obs-meta">
                                {alarm.metricName} ({alarm.comparisonOperator} {alarm.threshold})
                              </div>
                            </div>
                            <span className={alarmBadgeClass(alarm.state)}>{alarm.state}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* S3 Bucket Security & Live Objects */}
                <div className="card" style={{ marginBottom: 'var(--space-8)' }}>
                  <div className="obs-panel__header">
                    <h2 className="obs-panel__title">
                      S3 Bucket Monitoring ({data.s3?.bucketName})
                    </h2>
                    <div className="obs-toolbar__group">
                      <span
                        className={`badge ${
                          s3Sec?.publicAccessBlocked ? 'badge--success' : 'badge--danger'
                        }`}
                      >
                        <ShieldCheck size={12} aria-hidden="true" />
                        Public Access: {s3Sec?.publicAccessBlocked ? 'Blocked' : 'Open'}
                      </span>
                      <span className="badge badge--navy">
                        Versioning: {s3Sec?.versioningStatus || 'Unknown'}
                      </span>
                      <span className="badge badge--purple">
                        Encryption: {s3Sec?.sseAlgorithm || 'None'}
                      </span>
                    </div>
                  </div>

                  {s3Cw && (
                    <div className="obs-kv-list" style={{ marginBottom: 'var(--space-5)' }}>
                      <div className="obs-kv">
                        <span className="obs-kv__label">Live Object Count</span>
                        <span className="obs-kv__value">
                          {s3Live ? formatNumber(s3Live.objectCount) : '—'}
                        </span>
                      </div>
                      <div className="obs-kv">
                        <span className="obs-kv__label">Live Bucket Size</span>
                        <span className="obs-kv__value">
                          {s3Live ? formatBytes(s3Live.totalBytes) : '—'}
                        </span>
                      </div>
                      <div className="obs-kv">
                        <span className="obs-kv__label">CloudWatch Daily Storage</span>
                        <span className="obs-kv__value">
                          {s3Cw.dailyReportedBytes !== null
                            ? formatBytes(s3Cw.dailyReportedBytes)
                            : 'Pending daily metric'}
                        </span>
                      </div>
                      <div className="obs-kv">
                        <span className="obs-kv__label">CloudWatch Daily Objects</span>
                        <span className="obs-kv__value">
                          {s3Cw.dailyReportedObjects !== null
                            ? formatNumber(s3Cw.dailyReportedObjects)
                            : 'Pending daily metric'}
                        </span>
                      </div>
                    </div>
                  )}

                  <div
                    tabIndex={0}
                    role="region"
                    aria-labelledby="s3-objects-caption"
                    className="obs-table-wrapper"
                  >
                    <table className="obs-table">
                      <caption id="s3-objects-caption">
                        Live S3 Objects in {data.s3?.bucketName}
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Object Key</th>
                          <th scope="col">Size</th>
                          <th scope="col">Storage Class</th>
                          <th scope="col">Last Modified</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(s3Live?.objects || []).map((obj) => (
                          <tr key={obj.key}>
                            <th scope="row" className="obs-table__mono">
                              {obj.key}
                            </th>
                            <td data-label="Size">{formatBytes(obj.size)}</td>
                            <td data-label="Storage Class">{obj.storageClass}</td>
                            <td data-label="Last Modified">{formatTimestamp(obj.lastModified)}</td>
                          </tr>
                        ))}
                        {(!s3Live?.objects || s3Live.objects.length === 0) && (
                          <tr>
                            <td colSpan={4}>Bucket is currently empty.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Access Logs Summary (if prod logging bucket enabled) */}
                {accessLogs && (
                  <div className="card">
                    <div className="obs-panel__header">
                      <h2 className="obs-panel__title">
                        Recent CloudFront Edge Logs ({accessLogs.logBucket})
                      </h2>
                      <span className="badge badge--info">
                        {formatNumber(accessLogs.totalLogFiles)} log files (
                        {formatBytes(accessLogs.totalLogBytes)})
                      </span>
                    </div>
                    <p className="obs-meta" style={{ marginBottom: 'var(--space-4)' }}>
                      Parsed {formatNumber(accessLogs.parsedRequests)} recent requests across the
                      latest {accessLogs.sampledFiles} gzipped log files.
                    </p>
                    <div className="obs-kv-list" style={{ marginBottom: 'var(--space-5)' }}>
                      {Object.entries(accessLogs.cacheOutcomes || {}).map(([outcome, count]) => (
                        <div key={outcome} className="obs-kv">
                          <span className="obs-kv__label">Edge {outcome}</span>
                          <span className="obs-kv__value">{formatNumber(count)}</span>
                        </div>
                      ))}
                    </div>
                    {accessLogs.topPaths?.length > 0 && (
                      <div
                        tabIndex={0}
                        role="region"
                        aria-labelledby="top-paths-caption"
                        className="obs-table-wrapper"
                      >
                        <table className="obs-table">
                          <caption id="top-paths-caption">Top Requested Paths (Recent Logs)</caption>
                          <thead>
                            <tr>
                              <th scope="col">Path</th>
                              <th scope="col">Requests</th>
                            </tr>
                          </thead>
                          <tbody>
                            {accessLogs.topPaths.map((row) => (
                              <tr key={row.path}>
                                <th scope="row" className="obs-table__mono">
                                  {row.path}
                                </th>
                                <td data-label="Requests">{formatNumber(row.count)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </>
            )
          )}
        </div>
      </section>
    </>
  );
}
