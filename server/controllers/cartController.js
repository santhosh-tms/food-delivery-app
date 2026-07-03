const Cart = require('../models/Cart');
const FoodItem = require('../models/FoodItem');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id })
      .populate('items.foodItem')
      .populate('restaurant', 'name');

    if (!cart) {
      return res.json({
        success: true,
        cart: { items: [], restaurant: null }
      });
    }

    res.json({
      success: true,
      cart
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
exports.addToCart = async (req, res) => {
  try {
    const { foodItemId, quantity, specialInstructions } = req.body;

    const foodItem = await FoodItem.findById(foodItemId);
    if (!foodItem) {
      return res.status(404).json({ success: false, message: 'Food item not found' });
    }

    let cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      // Create new cart
      cart = await Cart.create({
        user: req.user.id,
        restaurant: foodItem.restaurant,
        items: [{ foodItem: foodItemId, quantity, specialInstructions }]
      });
    } else {
      // Check if adding from different restaurant
      if (cart.restaurant && cart.restaurant.toString() !== foodItem.restaurant.toString() && cart.items.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot add items from different restaurants. Please clear cart first.'
        });
      }

      // Check if item already in cart
      const itemIndex = cart.items.findIndex(
        item => item.foodItem.toString() === foodItemId
      );

      if (itemIndex > -1) {
        cart.items[itemIndex].quantity += quantity;
      } else {
        cart.items.push({ foodItem: foodItemId, quantity, specialInstructions });
      }

      if (!cart.restaurant) {
        cart.restaurant = foodItem.restaurant;
      }

      await cart.save();
    }

    cart = await Cart.findById(cart._id)
      .populate('items.foodItem')
      .populate('restaurant', 'name');

    res.json({
      success: true,
      cart
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    const itemIndex = cart.items.findIndex(
      item => item._id.toString() === req.params.itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ success: false, message: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    // If cart is empty, remove restaurant reference
    if (cart.items.length === 0) {
      cart.restaurant = null;
    }

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.foodItem')
      .populate('restaurant', 'name');

    res.json({
      success: true,
      cart: updatedCart
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
exports.removeFromCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });

    if (!cart) {
      return res.status(404).json({ success: false, message: 'Cart not found' });
    }

    cart.items = cart.items.filter(
      item => item._id.toString() !== req.params.itemId
    );

    if (cart.items.length === 0) {
      cart.restaurant = null;
    }

    await cart.save();

    const updatedCart = await Cart.findById(cart._id)
      .populate('items.foodItem')
      .populate('restaurant', 'name');

    res.json({
      success: true,
      cart: updatedCart
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
exports.clearCart = async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.user.id });
    res.json({
      success: true,
      message: 'Cart cleared',
      cart: { items: [], restaurant: null }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};