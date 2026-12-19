const MS_PER_DAY = 1000 * 60 * 60 * 24;

const roundToTwo = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

/**
 * Normalize a date to UTC midnight so day differences are unaffected by
 * local timezone offsets or daylight saving time transitions.
 */
const toUtcStartOfDay = (dateInput) => {
  const date = new Date(dateInput);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};

/**
 * Whole days from today (or referenceDate) to nextBillingDate.
 * Returns 0 if due today, negative if overdue.
 */
const getDaysUntilRenewal = (nextBillingDate, referenceDate = new Date()) => {
  const target = toUtcStartOfDay(nextBillingDate);
  const today = toUtcStartOfDay(referenceDate);
  return Math.round((target - today) / MS_PER_DAY);
};

/**
 * Convert any billing cycle price to an equivalent monthly cost:
 * weekly = price * 52 / 12, monthly = price, yearly = price / 12.
 */
const calculateMonthlyCost = (price, billingCycle = 'monthly') => {
  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return 0;
  }

  switch (billingCycle) {
    case 'weekly':
      return roundToTwo((numericPrice * 52) / 12);
    case 'yearly':
      return roundToTwo(numericPrice / 12);
    case 'monthly':
    default:
      return roundToTwo(numericPrice);
  }
};

/**
 * Return a plain subscription object enriched with server-computed fields.
 */
const attachComputedFields = (doc, referenceDate = new Date()) => {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...obj,
    daysUntilRenewal: getDaysUntilRenewal(obj.nextBillingDate, referenceDate),
    monthlyCost: calculateMonthlyCost(obj.price, obj.billingCycle),
  };
};

module.exports = {
  roundToTwo,
  getDaysUntilRenewal,
  calculateMonthlyCost,
  attachComputedFields,
};
