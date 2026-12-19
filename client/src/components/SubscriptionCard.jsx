import RenewalBadge from './RenewalBadge.jsx';
import { capitalize, formatCurrency, formatDate } from '../utils/format.js';

function SubscriptionCard({ subscription, onEdit, onCancel, onDelete, busyId }) {
  const isCancelled = subscription.status === 'cancelled';
  const isBusy = busyId === subscription._id;

  return (
    <article className={`sub-card ${isCancelled ? 'cancelled' : ''}`}>
      <div className="sub-card-header">
        <div>
          <h3 className="sub-card-title">{subscription.name}</h3>
          <span className="sub-card-category">{subscription.category}</span>
        </div>
        <RenewalBadge daysUntilRenewal={subscription.daysUntilRenewal} status={subscription.status} />
      </div>

      <div className="sub-price-row">
        <span className="sub-price">{formatCurrency(subscription.price)}</span>
        <span className="sub-cycle">/ {subscription.billingCycle}</span>
        {subscription.billingCycle !== 'monthly' && (
          <span className="sub-monthly-note">
            ({formatCurrency(subscription.monthlyCost)}/mo)
          </span>
        )}
      </div>

      <div className="sub-badges">
        <span className={`badge ${isCancelled ? 'badge-neutral' : 'badge-green'}`}>
          {capitalize(subscription.status)}
        </span>
        <span className="badge badge-neutral">Usage: {capitalize(subscription.usage)}</span>
      </div>

      <div className="sub-card-meta">
        Next billing: <strong>{formatDate(subscription.nextBillingDate)}</strong>
      </div>

      {subscription.notes && <p className="sub-notes">{subscription.notes}</p>}

      <div className="sub-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={isBusy}
          onClick={() => onEdit(subscription)}
        >
          Edit
        </button>
        {!isCancelled && (
          <button
            type="button"
            className="btn btn-warning btn-sm"
            disabled={isBusy}
            onClick={() => onCancel(subscription)}
          >
            {isBusy ? 'Updating...' : 'Cancel'}
          </button>
        )}
        <button
          type="button"
          className="btn btn-danger btn-sm"
          disabled={isBusy}
          onClick={() => onDelete(subscription)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default SubscriptionCard;
