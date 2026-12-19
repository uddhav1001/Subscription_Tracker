import { useEffect, useState } from 'react';
import {
  BILLING_CYCLES,
  CATEGORIES,
  USAGE_LEVELS,
  capitalize,
  toDateInputValue,
} from '../utils/format.js';

const getInitialValues = (subscription) => {
  if (!subscription) {
    const today = new Date().toISOString().slice(0, 10);
    return {
      name: '',
      price: '',
      billingCycle: 'monthly',
      nextBillingDate: today,
      category: 'Entertainment',
      usage: 'frequent',
      status: 'active',
      notes: '',
    };
  }

  return {
    name: subscription.name || '',
    price: subscription.price ?? '',
    billingCycle: subscription.billingCycle || 'monthly',
    nextBillingDate: toDateInputValue(subscription.nextBillingDate),
    category: subscription.category || 'Entertainment',
    usage: subscription.usage || 'frequent',
    status: subscription.status || 'active',
    notes: subscription.notes || '',
  };
};

const validateClient = (values) => {
  const errors = {};
  const trimmedName = values.name.trim();

  if (trimmedName.length < 2 || trimmedName.length > 50) {
    errors.name = 'Name must be between 2 and 50 characters';
  }

  const priceNum = Number(values.price);
  if (!values.price || !Number.isFinite(priceNum) || priceNum <= 0) {
    errors.price = 'Price must be greater than 0';
  }

  if (!values.nextBillingDate) {
    errors.nextBillingDate = 'Next billing date is required';
  }

  if (!CATEGORIES.includes(values.category)) {
    errors.category = 'Please choose a valid category';
  }

  if (values.notes.trim().length > 200) {
    errors.notes = 'Notes must be at most 200 characters';
  }

  return errors;
};

function SubscriptionForm({ initialData, onSubmit, onClose, isSubmitting, serverErrors = {} }) {
  const [values, setValues] = useState(() => getInitialValues(initialData));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(getInitialValues(initialData));
    setErrors({});
  }, [initialData]);

  const mergedErrors = { ...errors, ...serverErrors };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const clientErrors = validateClient(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    onSubmit({
      ...values,
      name: values.name.trim(),
      price: Number(values.price),
      notes: values.notes.trim(),
    });
  };

  const isEditing = Boolean(initialData);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="sub-form-title">
      <div className="modal">
        <div className="modal-header">
          <h2 id="sub-form-title">{isEditing ? 'Edit Subscription' : 'Add Subscription'}</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close form"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group form-group-full">
              <label className="form-label" htmlFor="name">
                Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className={`input ${mergedErrors.name ? 'input-error' : ''}`}
                value={values.name}
                onChange={handleChange}
                placeholder="e.g. Netflix"
              />
              {mergedErrors.name && <span className="field-error">{mergedErrors.name}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="price">
                Price (USD) *
              </label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0.01"
                className={`input ${mergedErrors.price ? 'input-error' : ''}`}
                value={values.price}
                onChange={handleChange}
                placeholder="15.99"
              />
              {mergedErrors.price && <span className="field-error">{mergedErrors.price}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="billingCycle">
                Billing Cycle
              </label>
              <select
                id="billingCycle"
                name="billingCycle"
                className="select"
                value={values.billingCycle}
                onChange={handleChange}
              >
                {BILLING_CYCLES.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {capitalize(cycle)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="nextBillingDate">
                Next Billing Date *
              </label>
              <input
                id="nextBillingDate"
                name="nextBillingDate"
                type="date"
                className={`input ${mergedErrors.nextBillingDate ? 'input-error' : ''}`}
                value={values.nextBillingDate}
                onChange={handleChange}
              />
              {mergedErrors.nextBillingDate && (
                <span className="field-error">{mergedErrors.nextBillingDate}</span>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="category">
                Category *
              </label>
              <select
                id="category"
                name="category"
                className={`select ${mergedErrors.category ? 'input-error' : ''}`}
                value={values.category}
                onChange={handleChange}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {mergedErrors.category && <span className="field-error">{mergedErrors.category}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="usage">
                Usage Frequency
              </label>
              <select
                id="usage"
                name="usage"
                className="select"
                value={values.usage}
                onChange={handleChange}
              >
                {USAGE_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {capitalize(level)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                name="status"
                className="select"
                value={values.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div className="form-group form-group-full">
              <label className="form-label" htmlFor="notes">
                Notes ({values.notes.length}/200)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows="3"
                className={`textarea ${mergedErrors.notes ? 'input-error' : ''}`}
                value={values.notes}
                onChange={handleChange}
                placeholder="Plan details, reminder, or why you keep it..."
              />
              {mergedErrors.notes && <span className="field-error">{mergedErrors.notes}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SubscriptionForm;
