const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');
const connectDB = require('../config/db');

dotenv.config({ path: './server/.env' });

const users = [
  {
    name: 'Admin User',
    email: 'admin@gmail.com',
    password: 'password123',
    phone: '+1234567890',
    role: 'admin'
  },
  {
    name: 'Restaurant Owner',
    email: 'owner@gmail.com',
    password: 'password123',
    phone: '+1234567891',
    role: 'restaurant_owner'
  },
  {
    name: 'John Customer',
    email: 'john@gmail.com',
    password: 'password123',
    phone: '+1234567892',
    role: 'customer'
  },
  {
    name: 'Delivery Partner',
    email: 'delivery@gmail.com',
    password: 'password123',
    phone: '+1234567893',
    role: 'delivery_partner'
  }
];

const restaurants = [
  {
    name: 'Bella Italia',
    description: 'Authentic Italian cuisine with fresh ingredients.',
    cuisine: ['Italian', 'Pizza', 'Pasta'],
    phone: '+1234567894',
    email: 'bella@gmail.com',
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
    description: 'Premium Chinese and Asian fusion dishes.',
    cuisine: ['Chinese', 'Asian', 'Noodles'],
    phone: '+1234567895',
    email: 'dragon@gmail.com',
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
    name: 'Taj Mahal Curry',
    description: 'Exquisite Indian curries and tandoori.',
    cuisine: ['Indian', 'Curry', 'Tandoori'],
    phone: '+1234567896',
    email: 'taj@gmail.com',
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
  { name: 'Margherita Pizza', description: 'Classic tomato, mozzarella, basil', price: 12.99, category: 'main_course', dietary: { isVegetarian: true }, calories: 850, preparationTime: 15, isAvailable: true, isPopular: true },
  { name: 'Pepperoni Pizza', description: 'Tomato, mozzarella, pepperoni', price: 14.99, category: 'main_course', dietary: { isSpicy: true }, calories: 1100, preparationTime: 15, isAvailable: true, isPopular: true },
  { name: 'Fettuccine Alfredo', description: 'Creamy parmesan sauce', price: 13.99, category: 'main_course', dietary: { isVegetarian: true }, calories: 950, preparationTime: 18, isAvailable: true },
  { name: 'Tiramisu', description: 'Coffee-soaked ladyfingers', price: 7.99, category: 'dessert', dietary: { isVegetarian: true }, calories: 450, preparationTime: 5, isAvailable: true },
  { name: 'Kung Pao Chicken', description: 'Stir-fried with peanuts, chili', price: 11.99, category: 'main_course', dietary: { isSpicy: true }, calories: 650, preparationTime: 12, isAvailable: true, isPopular: true },
  { name: 'Spring Rolls', description: 'Crispy vegetable rolls', price: 5.99, category: 'appetizer', dietary: { isVegetarian: true, isVegan: true }, calories: 280, preparationTime: 8, isAvailable: true },
  { name: 'Beef Chow Mein', description: 'Stir-fried noodles with beef', price: 10.99, category: 'main_course', calories: 720, preparationTime: 14, isAvailable: true },
  { name: 'Butter Chicken', description: 'Creamy tomato sauce, spices', price: 15.99, category: 'main_course', dietary: { isGlutenFree: true }, calories: 780, preparationTime: 20, isAvailable: true, isPopular: true },
  { name: 'Paneer Tikka', description: 'Grilled cottage cheese', price: 13.99, category: 'main_course', dietary: { isVegetarian: true, isGlutenFree: true, isSpicy: true }, calories: 620, preparationTime: 18, isAvailable: true },
  { name: 'Garlic Naan', description: 'Soft bread with garlic butter', price: 3.99, category: 'appetizer', dietary: { isVegetarian: true }, calories: 320, preparationTime: 5, isAvailable: true }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await User.deleteMany();
    await Restaurant.deleteMany();
    await FoodItem.deleteMany();

    console.log('Data cleared...');

    const createdUsers = await User.create(users);
    console.log(`${createdUsers.length} users created`);

    const ownerUser = createdUsers.find(u => u.role === 'restaurant_owner');

    const restaurantsWithOwner = restaurants.map(r => ({
      ...r,
      owner: ownerUser._id
    }));

    const createdRestaurants = await Restaurant.create(restaurantsWithOwner);
    console.log(`${createdRestaurants.length} restaurants created`);

    const foodItemsWithRestaurant = [];
    for (let i = 0; i < 4; i++) foodItemsWithRestaurant.push({ ...foodItems[i], restaurant: createdRestaurants[0]._id });
    for (let i = 4; i < 7; i++) foodItemsWithRestaurant.push({ ...foodItems[i], restaurant: createdRestaurants[1]._id });
    for (let i = 7; i < 10; i++) foodItemsWithRestaurant.push({ ...foodItems[i], restaurant: createdRestaurants[2]._id });

    const createdFoodItems = await FoodItem.create(foodItemsWithRestaurant);
    console.log(`${createdFoodItems.length} food items created`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest Accounts:');
    console.log('Admin: admin@gmail.com / password123');
    console.log('Owner: owner@gmail.com / password123');
    console.log('Customer: john@gmail.com / password123');
    console.log('Delivery: delivery@gmail.com / password123');

    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;