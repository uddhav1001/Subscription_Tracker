const mongoose = require('mongoose');

const BILLING_CYCLES = ['weekly', 'monthly', 'yearly'];
const CATEGORIES = [
  'Entertainment',
  'Music',
  'Fitness',
  'Education',
  'Productivity',
  'Shopping',
  'Other',
];
const USAGE_LEVELS = ['frequent', 'occasional', 'rarely'];
const STATUSES = ['active', 'cancelled'];

const subscriptionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Subscription name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [50, 'Name must be at most 50 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      validate: {
        validator: (value) => typeof value === 'number' && Number.isFinite(value) && value > 0,
        message: 'Price must be greater than 0',
      },
    },
    billingCycle: {
      type: String,
      enum: {
        values: BILLING_CYCLES,
        message: 'Billing cycle must be weekly, monthly, or yearly',
      },
      default: 'monthly',
    },
    nextBillingDate: {
      type: Date,
      required: [true, 'Next billing date is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: CATEGORIES,
        message: `Category must be one of: ${CATEGORIES.join(', ')}`,
      },
    },
    usage: {
      type: String,
      enum: {
        values: USAGE_LEVELS,
        message: 'Usage must be frequent, occasional, or rarely',
      },
      default: 'frequent',
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: 'Status must be active or cancelled',
      },
      default: 'active',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes must be at most 200 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Subscription = mongoose.model('Subscription', subscriptionSchema);

module.exports = Subscription;
module.exports.BILLING_CYCLES = BILLING_CYCLES;
module.exports.CATEGORIES = CATEGORIES;
module.exports.USAGE_LEVELS = USAGE_LEVELS;
module.exports.STATUSES = STATUSES;
