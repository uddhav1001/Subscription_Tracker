import { useCallback, useEffect, useState } from 'react';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import SubscriptionCard from '../components/SubscriptionCard.jsx';
import SubscriptionForm from '../components/SubscriptionForm.jsx';
import { getErrorMessage, getValidationErrors, subscriptionApi } from '../services/api.js';
import { CATEGORIES } from '../utils/format.js';

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: '',
    sort: 'nextBillingDate',
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSub, setEditingSub] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formServerErrors, setFormServerErrors] = useState({});

  const fetchSubscriptions = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await subscriptionApi.getAll(filters);
      setSubscriptions(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubscriptions();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchSubscriptions]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const openAddForm = () => {
    setEditingSub(null);
    setFormServerErrors({});
    setIsFormOpen(true);
  };

  const openEditForm = (subscription) => {
    setEditingSub(subscription);
    setFormServerErrors({});
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingSub(null);
    setFormServerErrors({});
  };

  const handleFormSubmit = async (payload) => {
    try {
      setIsSubmitting(true);
      setFormServerErrors({});
      setError('');

      if (editingSub) {
        await subscriptionApi.update(editingSub._id, payload);
      } else {
        await subscriptionApi.create(payload);
      }

      closeForm();
      await fetchSubscriptions();
    } catch (err) {
      const fieldErrors = getValidationErrors(err);
      if (Object.keys(fieldErrors).length > 0) {
        setFormServerErrors(fieldErrors);
      } else {
        setError(getErrorMessage(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = async (subscription) => {
    try {
      setBusyId(subscription._id);
      setError('');
      await subscriptionApi.cancel(subscription._id);
      await fetchSubscriptions();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  const handleDelete = async (subscription) => {
    const confirmed = window.confirm(
      `Delete "${subscription.name}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      setBusyId(subscription._id);
      setError('');
      await subscriptionApi.remove(subscription._id);
      await fetchSubscriptions();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Subscriptions</h1>
          <p className="page-subtitle">Search, filter, add, edit, or cancel your plans.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddForm}>
          + Add Subscription
        </button>
      </div>

      <section className="filters-bar" aria-label="Filter subscriptions">
        <input
          type="search"
          name="search"
          className="input"
          placeholder="Search by name..."
          value={filters.search}
          onChange={handleFilterChange}
        />
        <select
          name="category"
          className="select"
          value={filters.category}
          onChange={handleFilterChange}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          name="status"
          className="select"
          value={filters.status}
          onChange={handleFilterChange}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          name="sort"
          className="select"
          value={filters.sort}
          onChange={handleFilterChange}
          aria-label="Sort subscriptions"
        >
          <option value="nextBillingDate">Sort: Next Billing Date</option>
          <option value="price">Sort: Price (High to Low)</option>
          <option value="name">Sort: Name (A–Z)</option>
        </select>
      </section>

      <ErrorMessage message={error} onRetry={fetchSubscriptions} />

      {loading ? (
        <Loader message="Loading subscriptions..." />
      ) : subscriptions.length === 0 ? (
        <div className="panel empty-state">
          <h3>No subscriptions found</h3>
          <p>Try clearing your filters or add a new subscription to start tracking.</p>
          <button type="button" className="btn btn-primary" onClick={openAddForm}>
            Add Subscription
          </button>
        </div>
      ) : (
        <section className="subs-grid" aria-label="Subscriptions list">
          {subscriptions.map((sub) => (
            <SubscriptionCard
              key={sub._id}
              subscription={sub}
              onEdit={openEditForm}
              onCancel={handleCancel}
              onDelete={handleDelete}
              busyId={busyId}
            />
          ))}
        </section>
      )}

      {isFormOpen && (
        <SubscriptionForm
          initialData={editingSub}
          onSubmit={handleFormSubmit}
          onClose={closeForm}
          isSubmitting={isSubmitting}
          serverErrors={formServerErrors}
        />
      )}
    </div>
  );
}

export default Subscriptions;
