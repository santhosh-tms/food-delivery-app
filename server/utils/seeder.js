const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: './server/.env' });

const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');

const connectDB = require('../config/db');

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@foodieexpress.com',
    password: 'password123',
    phone: '+1234567890',
    role: 'admin'
  },
  {
    name: 'Restaurant Owner',
    email: 'owner@foodieexpress.com',
    password: 'password123',
    phone: '+1234567891',
    role: 'restaurant_owner'
  },
  {
    name: 'John Customer',
    email: 'john@example.com',
    password: 'password123',
    phone: '+1234567892',
    role: 'customer'
  }
];

const restaurants = [
  {
    name: 'Bella Italia',
    description: 'Authentic Italian cuisine with fresh ingredients and traditional recipes.',
    cuisine: ['Italian', 'Pizza', 'Pasta'],
    phone: '+1234567893',
    email: 'bella@italia.com',
    address: {
      street: '123 Pasta Lane',
      city: 'New York',
      state: 'NY',
      zipCode: '10001'
    },
    deliveryTime: { min: 25, max: 45 },
    deliveryFee: 2.99,
    minimumOrder: 15,
    isOpen: true
  },
  {
    name: 'Dragon Wok',
    description: 'Premium Chinese and Asian fusion dishes made with authentic spices.',
    cuisine: ['Chinese', 'Asian', 'Noodles'],
    phone: '+1234567894',
    email: 'dragon@wok.com',
    address: {
      street: '456 Dragon Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10002'
    },
    deliveryTime: { min: 20, max: 40 },
    deliveryFee: 1.99,
    minimumOrder: 12,
    isOpen: true
  },
  {
    name: 'Taj Mahal Curry House',
    description: 'Exquisite Indian curries and tandoori specialties.',
    cuisine: ['Indian', 'Curry', 'Tandoori'],
    phone: '+1234567895',
    email: 'taj@curry.com',
    address: {
      street: '789 Spice Road',
      city: 'New York',
      state: 'NY',
      zipCode: '10003'
    },
    deliveryTime: { min: 30, max: 50 },
    deliveryFee: 3.99,
    minimumOrder: 20,
    isOpen: true
  }
];

const foodItems = [
  // Bella Italia items
  {
    name: 'Margherita Pizza',
    description: 'Classic tomato sauce, fresh mozzarella, and basil on a thin crust.',
    price: 12.99,
    category: 'main_course',
    dietary: { isVegetarian: true, isVegan: false, isGlutenFree: false, isSpicy: false },
    calories: 850,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Pepperoni Pizza',
    description: 'Tomato sauce, mozzarella, and spicy pepperoni slices.',
    price: 14.99,
    category: 'main_course',
    dietary: { isVegetarian: false, isVegan: false, isGlutenFree: false, isSpicy: true },
    calories: 1100,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Fettuccine Alfredo',
    description: 'Creamy parmesan sauce with fettuccine pasta.',
    price: 13.99,
    category: 'main_course',
    dietary: { isVegetarian: true, isVegan: false, isGlutenFree: false, isSpicy: false },
    calories: 950,
    preparationTime: 18,
    isAvailable: true
  },
  {
    name: 'Tiramisu',
    description: 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone.',
    price: 7.99,
    category: 'dessert',
    dietary: { isVegetarian: true, isVegan: false, isGlutenFree: false, isSpicy: false },
    calories: 450,
    preparationTime: 5,
    isAvailable: true
  },
  // Dragon Wok items
  {
    name: 'Kung Pao Chicken',
    description: 'Stir-fried chicken with peanuts, vegetables, and chili peppers.',
    price: 11.99,
    category: 'main_course',
    dietary: { isVegetarian: false, isVegan: false, isGlutenFree: false, isSpicy: true },
    calories: 650,
    preparationTime: 12,
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Vegetable Spring Rolls',
    description: 'Crispy rolls filled with cabbage, carrots, and mushrooms.',
    price: 5.99,
    category: 'appetizer',
    dietary: { isVegetarian: true, isVegan: true, isGlutenFree: false, isSpicy: false },
    calories: 280,
    preparationTime: 8,
    isAvailable: true
  },
  {
    name: 'Beef Chow Mein',
    description: 'Stir-fried noodles with tender beef and fresh vegetables.',
    price: 10.99,
    category: 'main_course',
    dietary: { isVegetarian: false, isVegan: false, isGlutenFree: false, isSpicy: false },
    calories: 720,
    preparationTime: 14,
    isAvailable: true
  },
  // Taj Mahal items
  {
    name: 'Butter Chicken',
    description: 'Tender chicken in a rich, creamy tomato sauce with aromatic spices.',
    price: 15.99,
    category: 'main_course',
    dietary: { isVegetarian: false, isVegan: false, isGlutenFree: true, isSpicy: false },
    calories: 780,
    preparationTime: 20,
    isAvailable: true,
    isPopular: true
  },
  {
    name: 'Paneer Tikka Masala',
    description: 'Grilled cottage cheese in spiced tomato gravy.',
    price: 13.99,
    category: 'main_course',
    dietary: { isVegetarian: true, isVegan: false, isGlutenFree: true, isSpicy: true },
    calories: 620,
    preparationTime: 18,
    isAvailable: true
  },
  {
    name: 'Garlic Naan',
    description: 'Soft leavened bread topped with garlic and butter.',
    price: 3.99,
    category: 'appetizer',
    dietary: { isVegetarian: true, isVegan: false, isGlutenFree: false, isSpicy: false },
    calories: 320,
    preparationTime: 5,
    isAvailable: true
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Restaurant.deleteMany();
    await FoodItem.deleteMany();

    console.log('Data cleared...');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`${createdUsers.length} users created`);

    // Assign owner to restaurants
    const ownerUser = createdUsers.find(u => u.role === 'restaurant_owner');
    
    const restaurantsWithOwner = restaurants.map(r => ({
      ...r,
      owner: ownerUser._id
    }));

    const createdRestaurants = await Restaurant.create(restaurantsWithOwner);
    console.log(`${createdRestaurants.length} restaurants created`);

    // Create food items for each restaurant
    const foodItemsWithRestaurant = [];
    
    // Bella Italia items (first 4)
    for (let i = 0; i < 4; i++) {
      foodItemsWithRestaurant.push({
        ...foodItems[i],
        restaurant: createdRestaurants[0]._id
      });
    }
    
    // Dragon Wok items (next 3)
    for (let i = 4; i < 7; i++) {
      foodItemsWithRestaurant.push({
        ...foodItems[i],
        restaurant: createdRestaurants[1]._id
      });
    }
    
    // Taj Mahal items (last 3)
    for (let i = 7; i < 10; i++) {
      foodItemsWithRestaurant.push({
        ...foodItems[i],
        restaurant: createdRestaurants[2]._id
      });
    }

    const createdFoodItems = await FoodItem.create(foodItemsWithRestaurant);
    console.log(`${createdFoodItems.length} food items created`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@foodieexpress.com / password123');
    console.log('Owner: owner@foodieexpress.com / password123');
    console.log('Customer: john@example.com / password123');

    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Run seeder if executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;