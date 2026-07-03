const express = require('express');
const router = express.Router();
const {
  getRestaurants,
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  getNearbyRestaurants
} = require('../controllers/restaurantController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getRestaurants);
router.get('/nearby', getNearbyRestaurants);
router.get('/:id', getRestaurant);
router.post('/', protect, authorize('restaurant_owner', 'admin'), createRestaurant);
router.put('/:id', protect, authorize('restaurant_owner', 'admin'), updateRestaurant);
router.delete('/:id', protect, authorize('restaurant_owner', 'admin'), deleteRestaurant);

module.exports = router;