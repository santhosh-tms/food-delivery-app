const express = require('express');
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  updateOrderStatus,
  getRestaurantOrders,
  getMyRestaurantOrders,
  cancelOrder,
  rateOrder
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, createOrder);
router.get('/', protect, getMyOrders);
router.get('/my-restaurant-orders', protect, authorize('restaurant_owner', 'admin'), getMyRestaurantOrders);
router.get('/restaurant/:restaurantId', protect, authorize('restaurant_owner', 'admin'), getRestaurantOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);
router.post('/:id/rate', protect, rateOrder);

module.exports = router;