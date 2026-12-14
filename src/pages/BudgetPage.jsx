import React, { useState, useEffect, useCallback } from 'react';
import {
  DollarSign,
  Lock,
  LogOut,
  RefreshCw,
  TrendingUp,
  Activity,
  AlertTriangle,
  Wallet,
} from 'lucide-react';
import { StatsCard } from '../components/StatsCard';
import { LoadingState } from '../components/StateFeedback';
import { TimeSeriesChart } from '../components/TimeSeriesChart';
import { formatBytes, formatNumber, formatTimestamp, formatUsd } from '../utils/formatters';
import './ObservabilityPages.css';

const STORAGE_KEY = 'campusconnect_admin_token';

const BUDGET_RANGES = [
  { key: 'mtd', label: 'Month to Date' },
  { key: '30d', label: 'Last 30 Days' },
];

export function BudgetPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(STORAGE_KEY) || '');
  const [tokenInput, setTokenInput] = useState('');
  const [authError, setAuthError] = useState(null);
  const [range, setRange] = useState('mtd');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = 'Admin Cost & Budget | CampusConnect';
  }, []);

  const fetchBudget = useCallback(
    async (activeToken, selectedRange, forceRefresh = false, signal = undefined) => {
      if (!activeToken) return;
      setLoading(true);
      setError(null);
      setAuthError(null);
      try {
        const url = `/api/budget?range=${encodeURIComponent(selectedRange)}${
          forceRefresh ? '&refresh=1' : ''
        }`;
        const res = await fetch(url, {
          signal,
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${activeToken}`,
          },
        });

        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error(
            'Budget API (/api/budget) is not deployed on this CloudFront distribution yet. Run terraform apply to enable the /api/* backend.',
          );
        }

        const body = await res.json();
        if (res.status === 401) {
          sessionStorage.removeItem(STORAGE_KEY);
          setToken('');
          setData(null);
          setAuthError(body.error || 'Invalid admin passcode.');
          return;
        }
        if (!res.ok) {
          throw new Error(body.error || `Request failed with HTTP ${res.status}`);
        }
        setData(body);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load AWS billing & budget data.');
        }
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!token) return undefined;
    const controller = new AbortController();
    fetchBudget(token, range, false, controller.signal);
    return () => controller.abort();
  }, [token, range, fetchBudget]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const cleaned = tokenInput.trim();
    if (cleaned.length < 8) {
      setAuthError('Enter a valid admin token (at least 8 characters).');
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, cleaned);
    setToken(cleaned);
    setTokenInput('');
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setToken('');
    setData(null);
    setError(null);
    setAuthError(null);
  };

  const cpr = data?.costPerRequest;
  const projectBudget = data?.budgets?.projectBudget;
  const percentUsed = projectBudget?.percentUsed ?? 0;
  const progressClass =
    percentUsed >= 100
      ? 'obs-progress-fill obs-progress-fill--danger'
      : percentUsed >= 80
        ? 'obs-progress-fill obs-progress-fill--warn'
        : 'obs-progress-fill';

  const dailyChartData = (data?.dailyBreakdown || []).map((d) => ({
    label: d.date,
    costUSD: d.costUSD ?? 0,
  }));

  return (
    <>
      <section className="page-header">
        <div className="container">
          <div className="page-header__eyebrow">
            <Wallet size={14} aria-hidden="true" />
            Admin FinOps &amp; Cost Telemetry
          </div>
          <h1 className="page-header__title">AWS Budget &amp; Cost Per Request</h1>
          <p className="page-header__subtitle">
            Real AWS Cost Explorer spend, AWS Budgets utilization, and live cost-per-request
            computed directly from CloudFront traffic.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {!token ? (
            <div className="card obs-auth-card">
              <div className="obs-panel__header">
                <h2 className="obs-panel__title">Admin Authentication Required</h2>
                <span className="badge badge--purple">
                  <Lock size={12} aria-hidden="true" />
                  Protected Endpoint
                </span>
              </div>
              <p className="obs-meta" style={{ marginBottom: 'var(--space-4)' }}>
                Enter the <code>admin_access_token</code> configured in your Terraform environment
                to view real AWS billing and budget metrics.
              </p>

              {authError && (
                <div className="obs-alert obs-alert--error" role="alert">
                  <AlertTriangle size={16} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} noValidate={false}>
                <div className="obs-field">
                  <label htmlFor="admin-token">Admin Access Token</label>
                  <span id="admin-token-hint" className="obs-field__hint">
                    Minimum 8 characters (stored only in this browser tab session).
                  </span>
                  <input
                    id="admin-token"
                    name="adminToken"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="current-password"
                    aria-describedby="admin-token-hint"
                    value={tokenInput}
                    onChange={(e) => setTokenInput(e.target.value)}
                  />
                  <div className="obs-field__error" role="status">
                    Please enter an admin token of at least 8 characters.
                  </div>
                </div>
                <button type="submit" className="btn btn--primary" style={{ width: '100%' }}>
                  Unlock Cost &amp; Budget Dashboard
                </button>
              </form>
            </div>
          ) : (
            <>
              <div className="obs-toolbar">
                <div className="obs-toolbar__group" role="group" aria-label="Billing period">
                  {BUDGET_RANGES.map((r) => (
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
                    className="btn btn--secondary btn--sm"
                    onClick={() => fetchBudget(token, range, true)}
                    disabled={loading}
                    title="Fetches fresh Cost Explorer data ($0.01/AWS API call)"
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    Refresh Cost Explorer
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={handleSignOut}
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Sign Out
                  </button>
                  {data?.costExplorer?.fetchedAt && (
                    <span className="obs-meta">
                      Billing {data.costExplorer.fromCache ? '(cached)' : '(live)'}{' '}
                      {formatTimestamp(data.costExplorer.fetchedAt)}
                    </span>
                  )}
                </div>
              </div>

              {error && (
                <div className="obs-alert obs-alert--error" role="alert">
                  <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Budget API error:</strong> {error}
                  </div>
                </div>
              )}

              {loading && !data ? (
                <LoadingState count={4} />
              ) : (
                data && (
                  <>
                    {data.costExplorer?.error && (
                      <div className="obs-alert obs-alert--warning" role="status">
                        <AlertTriangle
                          size={18}
                          aria-hidden="true"
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                        <div>
                          <strong>Cost Explorer notice:</strong> {data.costExplorer.error}
                        </div>
                      </div>
                    )}

                    <div className="grid-4" style={{ marginBottom: 'var(--space-8)' }}>
                      <StatsCard
                        icon={DollarSign}
                        value={
                          cpr?.costPerRequestUSD !== null
                            ? formatUsd(cpr.costPerRequestUSD, 8)
                            : 'N/A'
                        }
                        label="Real Cost / Request"
                        detail={
                          cpr?.cloudfrontCostPerRequestUSD !== null
                            ? `CloudFront only: ${formatUsd(cpr.cloudfrontCostPerRequestUSD, 8)}`
                            : 'Needs >0 requests and active billing data'
                        }
                      />
                      <StatsCard
                        icon={TrendingUp}
                        value={
                          cpr?.costPer10kRequestsUSD !== null
                            ? formatUsd(cpr.costPer10kRequestsUSD, 4)
                            : 'N/A'
                        }
                        label="Cost / 10,000 Requests"
                        detail={
                          cpr?.costPerGBUSD !== null
                            ? `Cost / GB: ${formatUsd(cpr.costPerGBUSD, 4)}`
                            : 'Real blended unit cost'
                        }
                      />
                      <StatsCard
                        icon={Wallet}
                        value={
                          cpr?.totalCostUSD !== null ? formatUsd(cpr.totalCostUSD, 4) : 'Unavailable'
                        }
                        label={`AWS Spend (${data.range.toUpperCase()})`}
                        detail={
                          cpr?.cloudfrontCostUSD !== null
                            ? `CF: ${formatUsd(cpr.cloudfrontCostUSD, 4)} • S3: ${formatUsd(
                                cpr.s3CostUSD ?? 0,
                                4,
                              )}`
                            : data.startDate
                        }
                      />
                      <StatsCard
                        icon={Activity}
                        value={formatNumber(cpr?.totalRequests ?? 0)}
                        label={`Requests (${data.startDate})`}
                        detail={`Data served: ${formatBytes(cpr?.totalBytesDownloaded ?? 0)}`}
                      />
                    </div>

                    {/* AWS Budgets + Daily Cost Chart */}
                    <div className="grid-2" style={{ marginBottom: 'var(--space-8)' }}>
                      <div className="card">
                        <div className="obs-panel__header">
                          <h2 className="obs-panel__title">AWS Monthly Budget</h2>
                          {projectBudget && (
                            <span
                              className={`badge ${
                                percentUsed >= 80 ? 'badge--warning' : 'badge--success'
                              }`}
                            >
                              {percentUsed}% Used
                            </span>
                          )}
                        </div>
                        {data.budgetsError ? (
                          <div className="obs-alert obs-alert--warning" role="status">
                            {data.budgetsError}
                          </div>
                        ) : projectBudget ? (
                          <>
                            <div className="obs-kv-list">
                              <div className="obs-kv">
                                <span className="obs-kv__label">Budget Name</span>
                                <span className="obs-kv__value obs-table__mono">
                                  {projectBudget.name}
                                </span>
                              </div>
                              <div className="obs-kv">
                                <span className="obs-kv__label">Monthly Limit</span>
                                <span className="obs-kv__value">
                                  {formatUsd(projectBudget.limitUSD, 2)}
                                </span>
                              </div>
                              <div className="obs-kv">
                                <span className="obs-kv__label">Actual Spend</span>
                                <span className="obs-kv__value">
                                  {formatUsd(projectBudget.actualSpendUSD, 4)}
                                </span>
                              </div>
                              <div className="obs-kv">
                                <span className="obs-kv__label">Forecasted Spend</span>
                                <span className="obs-kv__value">
                                  {formatUsd(projectBudget.forecastedSpendUSD, 4)}
                                </span>
                              </div>
                            </div>
                            <div
                              className="obs-progress-track"
                              role="progressbar"
                              aria-label="Monthly AWS budget utilization"
                              aria-valuenow={Math.min(100, percentUsed)}
                              aria-valuemin={0}
                              aria-valuemax={100}
                            >
                              <div
                                className={progressClass}
                                style={{ width: `${Math.min(100, percentUsed)}%` }}
                              />
                            </div>
                          </>
                        ) : (
                          <p className="obs-meta">No AWS Budget found for this account yet.</p>
                        )}
                      </div>

                      <div className="card">
                        <div className="obs-panel__header">
                          <h2 className="obs-panel__title">Daily AWS Cost ({data.range.toUpperCase()})</h2>
                          <span className="badge badge--purple">Cost Explorer</span>
                        </div>
                        <TimeSeriesChart
                          title="Daily AWS spend in USD"
                          caption={`Unblended cost (${data.startDate} to ${data.endDateExclusive})`}
                          data={dailyChartData}
                          valueKey="costUSD"
                          formatValue={(v) => formatUsd(v, 4)}
                        />
                      </div>
                    </div>

                    {/* Service Breakdown + Daily Cost vs Requests Table */}
                    <div className="grid-2">
                      <div className="card">
                        <h2 className="obs-panel__title" style={{ marginBottom: 'var(--space-4)' }}>
                          Cost Breakdown by AWS Service
                        </h2>
                        <div
                          tabIndex={0}
                          role="region"
                          aria-labelledby="service-cost-caption"
                          className="obs-table-wrapper"
                        >
                          <table className="obs-table">
                            <caption id="service-cost-caption">
                              Unblended AWS Spend by Service
                            </caption>
                            <thead>
                              <tr>
                                <th scope="col">AWS Service</th>
                                <th scope="col">Cost (USD)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(data.costExplorer?.services || []).map((svc) => (
                                <tr key={svc.service}>
                                  <th scope="row">{svc.service}</th>
                                  <td data-label="Cost (USD)">{formatUsd(svc.costUSD, 6)}</td>
                                </tr>
                              ))}
                              {(!data.costExplorer?.services ||
                                data.costExplorer.services.length === 0) && (
                                <tr>
                                  <td colSpan={2}>
                                    No non-zero billing line items returned for this period yet.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="card">
                        <h2 className="obs-panel__title" style={{ marginBottom: 'var(--space-4)' }}>
                          Daily Cost vs Request Volume
                        </h2>
                        <div
                          tabIndex={0}
                          role="region"
                          aria-labelledby="daily-cpr-caption"
                          className="obs-table-wrapper"
                        >
                          <table className="obs-table">
                            <caption id="daily-cpr-caption">
                              Daily Cost Per Request Breakdown
                            </caption>
                            <thead>
                              <tr>
                                <th scope="col">Date (UTC)</th>
                                <th scope="col">Requests</th>
                                <th scope="col">AWS Cost</th>
                                <th scope="col">Cost / Req</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[...(data.dailyBreakdown || [])].reverse().map((row) => (
                                <tr key={row.date}>
                                  <th scope="row" className="obs-table__mono">
                                    {row.date}
                                  </th>
                                  <td data-label="Requests">{formatNumber(row.requests)}</td>
                                  <td data-label="AWS Cost">
                                    {row.costUSD !== null ? formatUsd(row.costUSD, 6) : '—'}
                                  </td>
                                  <td data-label="Cost / Req">
                                    {row.costPerRequestUSD !== null
                                      ? formatUsd(row.costPerRequestUSD, 8)
                                      : '—'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </>
                )
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
