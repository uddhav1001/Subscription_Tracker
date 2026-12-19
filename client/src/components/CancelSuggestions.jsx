import { formatCurrency } from '../utils/format.js';

function CancelSuggestions({ suggestions, totalPotentialMonthlySavings, onCancel, busyId }) {
  return (
    <section className="panel dashboard-grid-full">
      <div className="panel-header">
        <h2>Cancel Suggestions</h2>
        {suggestions.length > 0 && (
          <span className="savings-pill">
            Potential savings: {formatCurrency(totalPotentialMonthlySavings)}/mo (
            {formatCurrency(totalPotentialMonthlySavings * 12)}/yr)
          </span>
        )}
      </div>

      {suggestions.length === 0 ? (
        <div className="empty-state">
          <h3>No unused subscriptions found</h3>
          <p>Everything active is marked as frequently or occasionally used.</p>
        </div>
      ) : (
        <div className="suggestions-grid">
          {suggestions.map((sub) => (
            <article className="suggestion-card" key={sub._id}>
              <div className="suggestion-top">
                <div>
                  <h3 className="suggestion-title">{sub.name}</h3>
                  <span className="sub-card-category">{sub.category}</span>
                </div>
                <span className="badge badge-orange">Rarely used</span>
              </div>
              <div className="renewal-meta">
                {formatCurrency(sub.monthlyCost)} / month equivalent
              </div>
              <div className="suggestion-savings">
                Save {formatCurrency(sub.yearlySavings)} per year
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                disabled={busyId === sub._id}
                onClick={() => onCancel(sub)}
              >
                {busyId === sub._id ? 'Cancelling...' : 'Cancel it'}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default CancelSuggestions;
