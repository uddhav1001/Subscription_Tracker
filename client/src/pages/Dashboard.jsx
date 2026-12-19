import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CancelSuggestions from '../components/CancelSuggestions.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import RenewalBadge from '../components/RenewalBadge.jsx';
import SummaryCards from '../components/SummaryCards.jsx';
import { getErrorMessage, subscriptionApi } from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/format.js';

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [suggestionsData, setSuggestionsData] = useState({
    suggestions: [],
    totalPotentialMonthlySavings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [summaryRes, suggestionsRes] = await Promise.all([
        subscriptionApi.getSummary(),
        subscriptionApi.getSuggestions(),
      ]);
      setSummary(summaryRes);
      setSuggestionsData(suggestionsRes);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleCancelSuggestion = async (subscription) => {
    try {
      setBusyId(subscription._id);
      setError('');
      await subscriptionApi.cancel(subscription._id);
      await loadDashboard();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  if (loading) {
    return <Loader message="Loading dashboard..." />;
  }

  const maxCategorySpend =
    summary?.spendByCategory?.reduce((max, item) => Math.max(max, item.total), 0) || 1;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Your recurring spending overview and upcoming renewals.</p>
        </div>
        <Link to="/subscriptions" className="btn btn-primary">
          Manage Subscriptions
        </Link>
      </div>

      <ErrorMessage message={error} onRetry={loadDashboard} />

      {summary && (
        <>
          <SummaryCards summary={summary} />

          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-header">
                <h2>Renewing Soon (Next 7 Days)</h2>
                <span className="badge badge-neutral">{summary.upcomingRenewals.length}</span>
              </div>

              {summary.upcomingRenewals.length === 0 ? (
                <div className="empty-state">
                  <h3>All clear</h3>
                  <p>No active subscriptions are renewing in the next 7 days.</p>
                </div>
              ) : (
                <ul className="renewal-list">
                  {summary.upcomingRenewals.map((sub) => (
                    <li className="renewal-item" key={sub._id}>
                      <div className="renewal-info">
                        <div className="renewal-name">{sub.name}</div>
                        <div className="renewal-meta">
                          {sub.category} · {formatDate(sub.nextBillingDate)}
                        </div>
                      </div>
                      <div className="renewal-right">
                        <strong>{formatCurrency(sub.price)}</strong>
                        <RenewalBadge
                          daysUntilRenewal={sub.daysUntilRenewal}
                          status={sub.status}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <div className="panel-header">
                <h2>Spend by Category</h2>
                <span className="renewal-meta">Monthly equivalent</span>
              </div>

              {summary.spendByCategory.length === 0 ? (
                <div className="empty-state">
                  <h3>No active spend yet</h3>
                  <p>Add a subscription to see your spending breakdown.</p>
                </div>
              ) : (
                <div className="bar-list">
                  {summary.spendByCategory.map((item) => {
                    const widthPct = Math.max(4, Math.round((item.total / maxCategorySpend) * 100));
                    return (
                      <div className="bar-row" key={item.category}>
                        <div className="bar-label-row">
                          <span>{item.category}</span>
                          <span>{formatCurrency(item.total)}/mo</span>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${widthPct}%` }}
                            role="progressbar"
                            aria-label={`${item.category} spend`}
                            aria-valuenow={item.total}
                            aria-valuemin={0}
                            aria-valuemax={maxCategorySpend}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <CancelSuggestions
              suggestions={suggestionsData.suggestions}
              totalPotentialMonthlySavings={suggestionsData.totalPotentialMonthlySavings}
              onCancel={handleCancelSuggestion}
              busyId={busyId}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
