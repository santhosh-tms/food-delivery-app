const express = require('express');
const router = express.Router();

const {
  getRestaurants,
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  getNearbyRestaurants,
  getMyRestaurants
} = require('../controllers/restaurantController');

const { protect, authorize } = require('../middleware/auth');

// Public Routes
router.get('/', getRestaurants);
router.get('/nearby', getNearbyRestaurants);
router.get('/:id', getRestaurant);

// Protected Routes
router.get(
  '/my-restaurants',
  protect,
  authorize('restaurant_owner', 'admin'),
  getMyRestaurants
);

router.post(
  '/',
  protect,
  authorize('restaurant_owner', 'admin'),
  createRestaurant
);

router.put(
  '/:id',
  protect,
  authorize('restaurant_owner', 'admin'),
  updateRestaurant
);

router.delete(
  '/:id',
  protect,
  authorize('restaurant_owner', 'admin'),
  deleteRestaurant
);

module.exports = router;