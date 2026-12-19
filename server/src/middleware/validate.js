const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const AppError = require('../utils/AppError');
const {
  BILLING_CYCLES,
  CATEGORIES,
  USAGE_LEVELS,
  STATUSES,
} = require('../models/Subscription');

const handleValidationResult = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new AppError('Validation failed', 400, errors));
  }
  return next();
};

const validateObjectId = (req, _res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new AppError('Invalid subscription ID', 400));
  }
  return next();
};

const subscriptionRules = (isUpdate = false) => {
  const maybeOptional = (chain) => (isUpdate ? chain.optional() : chain);

  return [
    maybeOptional(
      body('name')
        .exists({ checkNull: true })
        .withMessage('Name is required')
        .isString()
        .withMessage('Name must be a string')
        .trim()
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters')
    ),
    maybeOptional(
      body('price')
        .exists({ checkNull: true })
        .withMessage('Price is required')
        .isFloat({ gt: 0 })
        .withMessage('Price must be a number greater than 0')
        .toFloat()
    ),
    body('billingCycle')
      .optional()
      .isIn(BILLING_CYCLES)
      .withMessage(`Billing cycle must be one of: ${BILLING_CYCLES.join(', ')}`),
    maybeOptional(
      body('nextBillingDate')
        .exists({ checkNull: true })
        .withMessage('Next billing date is required')
        .isISO8601()
        .withMessage('Next billing date must be a valid date')
    ),
    maybeOptional(
      body('category')
        .exists({ checkNull: true })
        .withMessage('Category is required')
        .isIn(CATEGORIES)
        .withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`)
    ),
    body('usage')
      .optional()
      .isIn(USAGE_LEVELS)
      .withMessage(`Usage must be one of: ${USAGE_LEVELS.join(', ')}`),
    body('status')
      .optional()
      .isIn(STATUSES)
      .withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('notes')
      .optional({ values: 'null' })
      .isString()
      .withMessage('Notes must be a string')
      .trim()
      .isLength({ max: 200 })
      .withMessage('Notes must be at most 200 characters'),
    handleValidationResult,
  ];
};

const validateCreateSubscription = subscriptionRules(false);
const validateUpdateSubscription = subscriptionRules(true);

module.exports = {
  validateObjectId,
  validateCreateSubscription,
  validateUpdateSubscription,
};
