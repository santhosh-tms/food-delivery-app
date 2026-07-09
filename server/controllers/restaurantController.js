const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Public
exports.getRestaurants = async (req, res) => {
  try {
    const { cuisine, search, sort, page = 1, limit = 10 } = req.query;

    let query = { isActive: true };

    if (cuisine) {
      query.cuisine = { $in: cuisine.split(',') };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = {};

    if (sort === 'rating') {
      sortOption = { rating: -1 };
    } else if (sort === 'deliveryTime') {
      sortOption = { 'deliveryTime.max': 1 };
    } else if (sort === 'name') {
      sortOption = { name: 1 };
    } else {
      sortOption = { createdAt: -1 };
    }

    const restaurants = await Restaurant.find(query)
      .sort(sortOption)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .populate('owner', 'name');

    const count = await Restaurant.countDocuments(query);

    res.json({
      success: true,
      count: restaurants.length,
      totalPages: Math.ceil(count / Number(limit)),
      currentPage: Number(page),
      restaurants
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single restaurant
// @route   GET /api/restaurants/:id
// @access  Public
exports.getRestaurant = async (req, res) => {
  try {

    const restaurant = await Restaurant.findById(req.params.id)
      .populate('owner', 'name phone');

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    const menuItems = await FoodItem.find({
      restaurant: req.params.id,
      isAvailable: true
    });

    res.json({
      success: true,
      restaurant,
      menuItems
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create restaurant
// @route   POST /api/restaurants
// @access  Private
exports.createRestaurant = async (req, res) => {
  try {

    req.body.owner = req.user.id;

    const restaurant = await Restaurant.create(req.body);

    res.status(201).json({
      success: true,
      restaurant
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update restaurant
// @route   PUT /api/restaurants/:id
// @access  Private
exports.updateRestaurant = async (req, res) => {
  try {

    let restaurant = await Restaurant.findById(req.params.id);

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

    restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    res.json({
      success: true,
      restaurant
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete restaurant
// @route   DELETE /api/restaurants/:id
// @access  Private
exports.deleteRestaurant = async (req, res) => {
  try {

    const restaurant = await Restaurant.findById(req.params.id);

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

    await restaurant.deleteOne();
    await FoodItem.deleteMany({
      restaurant: req.params.id
    });

    res.json({
      success: true,
      message: 'Restaurant removed'
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get nearby restaurants
// @route   GET /api/restaurants/nearby
// @access  Public
exports.getNearbyRestaurants = async (req, res) => {
  try {

    const { lat, lng, radius = 5000 } = req.query;

    const restaurants = await Restaurant.find({
      isActive: true,
      'address.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [
              parseFloat(lng),
              parseFloat(lat)
            ]
          },
          $maxDistance: parseInt(radius)
        }
      }
    });

    res.json({
      success: true,
      count: restaurants.length,
      restaurants
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my restaurants
// @route   GET /api/restaurants/my-restaurants
// @access  Private
exports.getMyRestaurants = async (req, res) => {
  try {

    const restaurants = await Restaurant.find({
      owner: req.user.id
    });

    res.json({
      success: true,
      count: restaurants.length,
      restaurants
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};