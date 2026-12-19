const express = require('express');
const {
  createSubscription,
  getSubscriptions,
  getSubscriptionById,
  updateSubscription,
  deleteSubscription,
  cancelSubscription,
  getSummary,
  getSuggestions,
} = require('../controllers/subscriptionController');
const {
  validateObjectId,
  validateCreateSubscription,
  validateUpdateSubscription,
} = require('../middleware/validate');

const router = express.Router();

// Static routes MUST be registered before /:id to prevent Express from matching them as IDs.
router.get('/summary', getSummary);
router.get('/suggestions', getSuggestions);

router.route('/').get(getSubscriptions).post(validateCreateSubscription, createSubscription);

router
  .route('/:id')
  .all(validateObjectId)
  .get(getSubscriptionById)
  .put(validateUpdateSubscription, updateSubscription)
  .delete(deleteSubscription);

router.patch('/:id/cancel', validateObjectId, cancelSubscription);

module.exports = router;
