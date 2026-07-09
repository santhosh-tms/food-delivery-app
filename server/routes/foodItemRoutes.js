const express = require('express');
const router = express.Router();
const {
  getFoodItems,
  getFoodItem,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  getMyFoodItems
} = require('../controllers/foodItemController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-items', protect, authorize('restaurant_owner', 'admin'), getMyFoodItems);
router.get('/', getFoodItems);
router.get('/:id', getFoodItem);
router.post('/', protect, authorize('restaurant_owner', 'admin'), createFoodItem);
router.put('/:id', protect, authorize('restaurant_owner', 'admin'), updateFoodItem);
router.delete('/:id', protect, authorize('restaurant_owner', 'admin'), deleteFoodItem);

module.exports = router;