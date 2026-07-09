const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');

// Get all food items
exports.getFoodItems = async (req, res) => {
  try {
    const {
      restaurant,
      category,
      search,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 20
    } = req.query;

    let query = { isAvailable: true };

    if (restaurant) query.restaurant = restaurant;
    if (category) query.category = category;

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = { createdAt: -1 };

    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'name') sortOption = { name: 1 };

    const foodItems = await FoodItem.find(query)
      .populate('restaurant', 'name')
      .sort(sortOption)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const count = await FoodItem.countDocuments(query);

    res.json({
      success: true,
      count: foodItems.length,
      totalPages: Math.ceil(count / Number(limit)),
      currentPage: Number(page),
      foodItems
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get one food item
exports.getFoodItem = async (req, res) => {
  try {

    const foodItem = await FoodItem.findById(req.params.id)
      .populate('restaurant', 'name deliveryTime deliveryFee');

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    res.json({
      success: true,
      foodItem
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Create
exports.createFoodItem = async (req, res) => {
  try {

    const restaurant = await Restaurant.findById(req.body.restaurant);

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

    const foodItem = await FoodItem.create(req.body);

    res.status(201).json({
      success: true,
      foodItem
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Update
exports.updateFoodItem = async (req, res) => {
  try {

    let foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    const restaurant = await Restaurant.findById(foodItem.restaurant);

    const isOwner = restaurant.owner.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    foodItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      foodItem
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Delete
exports.deleteFoodItem = async (req, res) => {
  try {

    const foodItem = await FoodItem.findById(req.params.id);

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    const restaurant = await Restaurant.findById(foodItem.restaurant);

    const isOwner = restaurant.owner.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    await foodItem.deleteOne();

    res.json({
      success: true,
      message: 'Food item removed'
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Get my food items
exports.getMyFoodItems = async (req, res) => {
  try {

    const restaurants = await Restaurant.find({
      owner: req.user.id
    }).select('_id');

    const restaurantIds = restaurants.map(r => r._id);

    const foodItems = await FoodItem.find({
      restaurant: { $in: restaurantIds }
    }).populate('restaurant', 'name');

    res.json({
      success: true,
      count: foodItems.length,
      foodItems
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};