const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');

// @desc    Get all food items
// @route   GET /api/food-items
// @access  Public
exports.getFoodItems = async (req, res) => {
  try {
    const { restaurant, category, search, minPrice, maxPrice, sort, page = 1, limit = 20 } = req.query;
    let query = { isAvailable: true };

    if (restaurant) query.restaurant = restaurant;
    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = {};
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'name') sortOption = { name: 1 };
    else sortOption = { createdAt: -1 };

    const foodItems = await FoodItem.find(query)
      .populate('restaurant', 'name')
      .sort(sortOption)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await FoodItem.countDocuments(query);

    res.json({
      success: true,
      count: foodItems.length,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      foodItems
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single food item
// @route   GET /api/food-items/:id
// @access  Public
exports.getFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id).populate('restaurant', 'name deliveryTime deliveryFee');
    
    if (!foodItem) {
      return res.status(404).json({ success: false, message: 'Food item not found' });
    }

    res.json({
      success: true,
      foodItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create food item
// @route   POST /api/food-items
// @access  Private (Restaurant Owner)
exports.createFoodItem = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.body.restaurant);
    
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const foodItem = await FoodItem.create(req.body);
    res.status(201).json({
      success: true,
      foodItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update food item
// @route   PUT /api/food-items/:id
// @access  Private (Restaurant Owner)
exports.updateFoodItem = async (req, res) => {
  try {
    let foodItem = await FoodItem.findById(req.params.id);
    
    if (!foodItem) {
      return res.status(404).json({ success: false, message: 'Food item not found' });
    }

    const restaurant = await Restaurant.findById(foodItem.restaurant);
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    foodItem = await FoodItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      foodItem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete food item
// @route   DELETE /api/food-items/:id
// @access  Private (Restaurant Owner)
exports.deleteFoodItem = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);
    
    if (!foodItem) {
      return res.status(404).json({ success: false, message: 'Food item not found' });
    }

    const restaurant = await Restaurant.findById(foodItem.restaurant);
    if (restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await foodItem.deleteOne();

    res.json({ success: true, message: 'Food item removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};