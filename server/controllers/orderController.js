const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');

// @desc    Create order from cart
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { deliveryAddress, contactPhone, paymentMethod, notes } = req.body;

    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.foodItem');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    const restaurant = await Restaurant.findById(cart.restaurant);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    let subtotal = 0;

    const orderItems = cart.items.map(item => {
      const itemTotal = item.foodItem.price * item.quantity;
      subtotal += itemTotal;

      return {
        foodItem: item.foodItem._id,
        name: item.foodItem.name,
        quantity: item.quantity,
        price: item.foodItem.price,
        specialInstructions: item.specialInstructions
      };
    });

    const deliveryFee = restaurant.deliveryFee || 0;
    const tax = subtotal * 0.08;
    const totalAmount = subtotal + deliveryFee + tax;

    const order = await Order.create({
      user: req.user.id,
      restaurant: cart.restaurant,
      items: orderItems,
      deliveryAddress,
      contactPhone,
      paymentMethod,
      subtotal,
      deliveryFee,
      tax,
      totalAmount,
      notes,
      estimatedDeliveryTime: new Date(
        Date.now() + restaurant.deliveryTime.max * 60000
      )
    });

    await Cart.findOneAndDelete({
      user: req.user.id
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('restaurant', 'name')
      .populate('user', 'name email');

    res.status(201).json({
      success: true,
      order: populatedOrder
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get logged-in user's orders
// @route   GET /api/orders
// @access  Private
exports.getMyOrders = async (req, res) => {
  try {

    const orders = await Order.find({
      user: req.user.id
    })
      .populate('restaurant', 'name images')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {

    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name phone address owner')
      .populate('user', 'name email phone')
      .populate('items.foodItem', 'name image');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (
      order.user._id.toString() !== req.user.id &&
      order.restaurant.owner?.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    res.json({
      success: true,
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res) => {
  try {

    const { orderStatus } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const restaurant = await Restaurant.findById(order.restaurant);

    const isOwner =
      restaurant.owner.toString() === req.user.id;

    const isAdmin =
      req.user.role === 'admin';

    const isDeliveryPartner =
      req.user.role === 'delivery_partner' &&
      order.deliveryPartner?.toString() === req.user.id;

    if (!isOwner && !isAdmin && !isDeliveryPartner) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    order.orderStatus = orderStatus;

    if (orderStatus === 'delivered') {
      order.actualDeliveryTime = new Date();
    }

    await order.save();

    res.json({
      success: true,
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
// @desc    Get restaurant orders
// @route   GET /api/orders/restaurant/:restaurantId
// @access  Private (Restaurant Owner/Admin)
exports.getRestaurantOrders = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.restaurantId);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    const isOwner = restaurant.owner.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const orders = await Order.find({
      restaurant: req.params.restaurantId
    })
      .populate('user', 'name phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (
      order.user.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (!['pending', 'confirmed'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled at this stage'
      });
    }

    order.orderStatus = 'cancelled';
    await order.save();

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Rate order
// @route   POST /api/orders/:id/rate
// @access  Private
exports.rateOrder = async (req, res) => {
  try {
    const { food, delivery, comment } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    if (order.orderStatus !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate delivered orders'
      });
    }

    order.rating = {
      food,
      delivery,
      comment
    };

    await order.save();

    const restaurant = await Restaurant.findById(order.restaurant);

    const allOrders = await Order.find({
      restaurant: order.restaurant,
      'rating.food': { $exists: true }
    });

    if (allOrders.length > 0) {
      const avgRating =
        allOrders.reduce((sum, o) => sum + o.rating.food, 0) /
        allOrders.length;

      restaurant.rating = Math.round(avgRating * 10) / 10;
      restaurant.totalReviews = allOrders.length;

      await restaurant.save();
    }

    res.json({
      success: true,
      message: 'Rating submitted successfully',
      order
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all orders for restaurants owned by logged-in owner
// @route   GET /api/orders/my-restaurant-orders
// @access  Private (Restaurant Owner/Admin)
exports.getMyRestaurantOrders = async (req, res) => {
  try {

    const restaurants = await Restaurant.find({
      owner: req.user.id
    }).select('_id');

    const restaurantIds = restaurants.map(r => r._id);

    const orders = await Order.find({
      restaurant: {
        $in: restaurantIds
      }
    })
      .populate('user', 'name phone')
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      orders
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};