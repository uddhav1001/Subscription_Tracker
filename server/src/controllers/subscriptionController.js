const Subscription = require('../models/Subscription');
const AppError = require('../utils/AppError');
const { attachComputedFields, roundToTwo } = require('../utils/dateHelpers');

const ALLOWED_SORTS = {
  nextBillingDate: { nextBillingDate: 1 },
  price: { price: -1 },
  name: { name: 1 },
};

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const pickAllowedFields = (body) => {
  const fields = [
    'name',
    'price',
    'billingCycle',
    'nextBillingDate',
    'category',
    'usage',
    'status',
    'notes',
  ];
  const data = {};
  for (const field of fields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }
  return data;
};

const createSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.create(pickAllowedFields(req.body));
  res.status(201).json({
    success: true,
    data: attachComputedFields(subscription),
  });
});

const getSubscriptions = asyncHandler(async (req, res) => {
  const { category, status, search, sort } = req.query;
  const filter = {};

  if (category) {
    filter.category = category;
  }
  if (status) {
    filter.status = status;
  }
  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.name = { $regex: escaped, $options: 'i' };
  }

  const sortOption = ALLOWED_SORTS[sort] || { nextBillingDate: 1 };
  const subscriptions = await Subscription.find(filter).sort(sortOption);

  res.status(200).json({
    success: true,
    count: subscriptions.length,
    data: subscriptions.map((doc) => attachComputedFields(doc)),
  });
});

const getSubscriptionById = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findById(req.params.id);
  if (!subscription) {
    throw new AppError('Subscription not found', 404);
  }

  res.status(200).json({
    success: true,
    data: attachComputedFields(subscription),
  });
});

const updateSubscription = asyncHandler(async (req, res) => {
  const updates = pickAllowedFields(req.body);
  const subscription = await Subscription.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!subscription) {
    throw new AppError('Subscription not found', 404);
  }

  res.status(200).json({
    success: true,
    data: attachComputedFields(subscription),
  });
});

const deleteSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findByIdAndDelete(req.params.id);
  if (!subscription) {
    throw new AppError('Subscription not found', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Subscription deleted successfully',
  });
});

const cancelSubscription = asyncHandler(async (req, res) => {
  const subscription = await Subscription.findByIdAndUpdate(
    req.params.id,
    { status: 'cancelled' },
    { new: true, runValidators: true }
  );

  if (!subscription) {
    throw new AppError('Subscription not found', 404);
  }

  res.status(200).json({
    success: true,
    data: attachComputedFields(subscription),
  });
});

const getSummary = asyncHandler(async (_req, res) => {
  const activeDocs = await Subscription.find({ status: 'active' }).sort({ nextBillingDate: 1 });
  const activeSubscriptions = activeDocs.map((doc) => attachComputedFields(doc));

  let totalMonthlySpend = 0;
  const categoryTotals = new Map();

  for (const sub of activeSubscriptions) {
    totalMonthlySpend += sub.monthlyCost;
    const prev = categoryTotals.get(sub.category) || 0;
    categoryTotals.set(sub.category, prev + sub.monthlyCost);
  }

  totalMonthlySpend = roundToTwo(totalMonthlySpend);
  const totalYearlySpend = roundToTwo(totalMonthlySpend * 12);

  // Include active subscriptions renewing within the next 7 days (0..7).
  const upcomingRenewals = activeSubscriptions.filter(
    (sub) => sub.daysUntilRenewal >= 0 && sub.daysUntilRenewal <= 7
  );

  const spendByCategory = Array.from(categoryTotals.entries())
    .map(([category, total]) => ({
      category,
      total: roundToTwo(total),
    }))
    .sort((a, b) => b.total - a.total);

  res.status(200).json({
    success: true,
    data: {
      totalMonthlySpend,
      totalYearlySpend,
      activeCount: activeSubscriptions.length,
      upcomingRenewals,
      spendByCategory,
    },
  });
});

const getSuggestions = asyncHandler(async (_req, res) => {
  const rarelyUsedDocs = await Subscription.find({
    status: 'active',
    usage: 'rarely',
  }).sort({ nextBillingDate: 1 });

  let totalPotentialMonthlySavings = 0;
  const suggestions = rarelyUsedDocs.map((doc) => {
    const sub = attachComputedFields(doc);
    totalPotentialMonthlySavings += sub.monthlyCost;
    return {
      ...sub,
      yearlySavings: roundToTwo(sub.monthlyCost * 12),
    };
  });

  suggestions.sort((a, b) => b.monthlyCost - a.monthlyCost);

  res.status(200).json({
    success: true,
    data: {
      suggestions,
      totalPotentialMonthlySavings: roundToTwo(totalPotentialMonthlySavings),
    },
  });
});

module.exports = {
  createSubscription,
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
  cancelSubscription,
  getSummary,
  getSuggestions,
};
