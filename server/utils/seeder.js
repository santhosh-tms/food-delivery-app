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
    rating: 4.7,
    totalReviews: 245,
    deliveryTime: { min: 25, max: 45 },
    deliveryFee: 2.99,
    minimumOrder: 15,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1513104890138-7c749659a591'
    ]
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
    rating: 4.6,
    totalReviews: 189,
    deliveryTime: { min: 20, max: 40 },
    deliveryFee: 1.99,
    minimumOrder: 12,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f'
    ]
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
    rating: 4.8,
    totalReviews: 320,
    deliveryTime: { min: 30, max: 50 },
    deliveryFee: 3.99,
    minimumOrder: 20,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe'
    ]
  },

  {
    name: 'Burger House',
    description: 'Juicy burgers, crispy fries and American classics.',
    cuisine: ['American', 'Burgers', 'Fast Food'],
    phone: '+1234567897',
    email: 'burger@gmail.com',
    address: {
      street: '21 Burger Avenue',
      city: 'New York',
      state: 'NY',
      zipCode: '10004'
    },
    rating: 4.5,
    totalReviews: 278,
    deliveryTime: { min: 20, max: 35 },
    deliveryFee: 2.49,
    minimumOrder: 10,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd'
    ]
  },

  {
    name: 'Tokyo Sushi',
    description: 'Fresh Japanese sushi, ramen and traditional dishes.',
    cuisine: ['Japanese', 'Sushi', 'Ramen'],
    phone: '+1234567898',
    email: 'tokyo@gmail.com',
    address: {
      street: '55 Sakura Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10005'
    },
    rating: 4.9,
    totalReviews: 410,
    deliveryTime: { min: 25, max: 45 },
    deliveryFee: 3.49,
    minimumOrder: 18,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1579871494447-9811cf80d66c'
    ]
  },

  {
    name: 'Taco Fiesta',
    description: 'Fresh Mexican tacos, burritos and nachos.',
    cuisine: ['Mexican', 'Tacos', 'Burritos'],
    phone: '+1234567899',
    email: 'taco@gmail.com',
    address: {
      street: '88 Mexico Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10006'
    },
    rating: 4.6,
    totalReviews: 210,
    deliveryTime: { min: 20, max: 40 },
    deliveryFee: 1.49,
    minimumOrder: 10,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b'
    ]
  },

  {
    name: 'Thai Spice',
    description: 'Authentic Thai curries, noodles and street food.',
    cuisine: ['Thai', 'Noodles', 'Curry'],
    phone: '+1234567800',
    email: 'thai@gmail.com',
    address: {
      street: '44 Bangkok Road',
      city: 'New York',
      state: 'NY',
      zipCode: '10007'
    },
    rating: 4.7,
    totalReviews: 165,
    deliveryTime: { min: 25, max: 45 },
    deliveryFee: 2.99,
    minimumOrder: 15,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd'
    ]
  },

  {
    name: 'Mediterranean Grill',
    description: 'Healthy Mediterranean and Greek cuisine.',
    cuisine: ['Mediterranean', 'Greek', 'Healthy'],
    phone: '+1234567801',
    email: 'medgrill@gmail.com',
    address: {
      street: '77 Athens Avenue',
      city: 'New York',
      state: 'NY',
      zipCode: '10008'
    },
    rating: 4.5,
    totalReviews: 140,
    deliveryTime: { min: 25, max: 40 },
    deliveryFee: 2.49,
    minimumOrder: 14,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1547592180-85f173990554'
    ]
  },

  {
    name: 'Chennai Spice',
    description: 'Authentic South Indian food and biryani.',
    cuisine: ['South Indian', 'Indian', 'Biryani'],
    phone: '+1234567802',
    email: 'chennai@gmail.com',
    address: {
      street: '12 Marina Road',
      city: 'New York',
      state: 'NY',
      zipCode: '10009'
    },
    rating: 4.8,
    totalReviews: 350,
    deliveryTime: { min: 25, max: 50 },
    deliveryFee: 2.99,
    minimumOrder: 12,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1630383249896-424e482df921'
    ]
  },

  {
    name: 'Sweet & Cream',
    description: 'Delicious cakes, waffles, desserts and ice cream.',
    cuisine: ['Desserts', 'Bakery', 'Ice Cream'],
    phone: '+1234567803',
    email: 'sweetcream@gmail.com',
    address: {
      street: '90 Sweet Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10010'
    },
    rating: 4.9,
    totalReviews: 500,
    deliveryTime: { min: 15, max: 30 },
    deliveryFee: 1.99,
    minimumOrder: 8,
    isOpen: true,
    images: [
      'https://images.unsplash.com/photo-1551024506-0bccd828d307'
    ]
  }
];

const foodItems = [
  // Bella Italia
  {
    name: 'Margherita Pizza',
    description: 'Classic tomato, mozzarella and fresh basil.',
    price: 12.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 850,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002'
  },
  {
    name: 'Pepperoni Pizza',
    description: 'Tomato, mozzarella and delicious pepperoni.',
    price: 14.99,
    category: 'main_course',
    dietary: {},
    calories: 1100,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e'
  },
  {
    name: 'Fettuccine Alfredo',
    description: 'Creamy parmesan sauce with fresh pasta.',
    price: 13.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 950,
    preparationTime: 18,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a'
  },
  {
    name: 'Lasagna',
    description: 'Layers of pasta, cheese, tomato sauce and meat.',
    price: 15.99,
    category: 'main_course',
    dietary: {},
    calories: 1050,
    preparationTime: 20,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3'
  },
  {
    name: 'Tiramisu',
    description: 'Coffee-soaked ladyfingers with creamy mascarpone.',
    price: 7.99,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 450,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9'
  },

  // Dragon Wok
  {
    name: 'Kung Pao Chicken',
    description: 'Chicken stir-fried with peanuts and chili.',
    price: 11.99,
    category: 'main_course',
    dietary: { isSpicy: true },
    calories: 650,
    preparationTime: 12,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e'
  },
  {
    name: 'Vegetable Spring Rolls',
    description: 'Crispy rolls filled with fresh vegetables.',
    price: 5.99,
    category: 'appetizer',
    dietary: { isVegetarian: true, isVegan: true },
    calories: 280,
    preparationTime: 8,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1548507200-1b7c6e8c2e3c'
  },
  {
    name: 'Beef Chow Mein',
    description: 'Stir-fried noodles with beef and vegetables.',
    price: 10.99,
    category: 'main_course',
    dietary: {},
    calories: 720,
    preparationTime: 14,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246'
  },
  {
    name: 'Chicken Fried Rice',
    description: 'Fried rice with chicken, egg and vegetables.',
    price: 10.49,
    category: 'main_course',
    dietary: {},
    calories: 680,
    preparationTime: 12,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b'
  },
  {
    name: 'Sweet and Sour Chicken',
    description: 'Crispy chicken with sweet and sour sauce.',
    price: 12.49,
    category: 'main_course',
    dietary: {},
    calories: 700,
    preparationTime: 15,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b'
  },

  // Taj Mahal Curry
  {
    name: 'Butter Chicken',
    description: 'Tender chicken in a creamy tomato curry.',
    price: 15.99,
    category: 'main_course',
    dietary: { isGlutenFree: true },
    calories: 780,
    preparationTime: 20,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398'
  },
  {
    name: 'Paneer Tikka',
    description: 'Grilled cottage cheese with Indian spices.',
    price: 13.99,
    category: 'main_course',
    dietary: {
      isVegetarian: true,
      isGlutenFree: true,
      isSpicy: true
    },
    calories: 620,
    preparationTime: 18,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8'
  },
  {
    name: 'Chicken Biryani',
    description: 'Fragrant basmati rice cooked with spiced chicken.',
    price: 14.99,
    category: 'main_course',
    dietary: { isSpicy: true },
    calories: 850,
    preparationTime: 25,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c'
  },
  {
    name: 'Garlic Naan',
    description: 'Soft Indian bread topped with garlic butter.',
    price: 3.99,
    category: 'appetizer',
    dietary: { isVegetarian: true },
    calories: 320,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950'
  },
  {
    name: 'Chicken Tikka',
    description: 'Grilled chicken pieces marinated in Indian spices.',
    price: 12.99,
    category: 'appetizer',
    dietary: { isSpicy: true },
    calories: 550,
    preparationTime: 18,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0'
  },

  // Burger House
  {
    name: 'Classic Cheeseburger',
    description: 'Beef patty with cheese, lettuce and tomato.',
    price: 11.99,
    category: 'main_course',
    dietary: {},
    calories: 750,
    preparationTime: 12,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd'
  },
  {
    name: 'Chicken Burger',
    description: 'Crispy chicken breast with fresh vegetables.',
    price: 10.99,
    category: 'main_course',
    dietary: {},
    calories: 680,
    preparationTime: 12,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086'
  },
  {
    name: 'French Fries',
    description: 'Crispy golden potato fries.',
    price: 4.99,
    category: 'appetizer',
    dietary: { isVegetarian: true, isVegan: true },
    calories: 420,
    preparationTime: 8,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877'
  },
  {
    name: 'BBQ Bacon Burger',
    description: 'Beef burger with bacon, BBQ sauce and cheese.',
    price: 14.99,
    category: 'main_course',
    dietary: {},
    calories: 950,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b'
  },
  {
    name: 'Chicken Nuggets',
    description: 'Crispy golden chicken nuggets.',
    price: 7.99,
    category: 'appetizer',
    dietary: {},
    calories: 500,
    preparationTime: 10,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1562967916-eb82221dfb92'
  },

  // Tokyo Sushi
  {
    name: 'California Roll',
    description: 'Crab, avocado and cucumber sushi roll.',
    price: 10.99,
    category: 'main_course',
    dietary: {},
    calories: 420,
    preparationTime: 12,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c'
  },
  {
    name: 'Salmon Sushi',
    description: 'Fresh salmon served over seasoned sushi rice.',
    price: 13.99,
    category: 'main_course',
    dietary: {},
    calories: 450,
    preparationTime: 12,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754'
  },
  {
    name: 'Chicken Ramen',
    description: 'Japanese noodles in rich chicken broth.',
    price: 12.99,
    category: 'main_course',
    dietary: {},
    calories: 650,
    preparationTime: 18,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624'
  },
  {
    name: 'Vegetable Ramen',
    description: 'Noodles with vegetables in Japanese broth.',
    price: 11.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 550,
    preparationTime: 18,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624'
  },
  {
    name: 'Gyoza',
    description: 'Japanese pan-fried dumplings.',
    price: 7.99,
    category: 'appetizer',
    dietary: {},
    calories: 380,
    preparationTime: 10,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c'
  },

  // Taco Fiesta
  {
    name: 'Chicken Tacos',
    description: 'Soft tacos with grilled chicken and salsa.',
    price: 9.99,
    category: 'main_course',
    dietary: {},
    calories: 520,
    preparationTime: 10,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b'
  },
  {
    name: 'Beef Burrito',
    description: 'Large tortilla filled with seasoned beef and rice.',
    price: 12.99,
    category: 'main_course',
    dietary: {},
    calories: 780,
    preparationTime: 12,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f'
  },
  {
    name: 'Nachos',
    description: 'Crispy tortilla chips with cheese and jalapenos.',
    price: 8.99,
    category: 'appetizer',
    dietary: { isVegetarian: true },
    calories: 600,
    preparationTime: 8,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1513456852971-30c0b8199d4d'
  },
  {
    name: 'Chicken Quesadilla',
    description: 'Grilled tortilla filled with chicken and cheese.',
    price: 10.99,
    category: 'main_course',
    dietary: {},
    calories: 650,
    preparationTime: 10,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1618040996337-56904b7850b9'
  },
  {
    name: 'Guacamole',
    description: 'Fresh avocado dip with lime and herbs.',
    price: 5.99,
    category: 'appetizer',
    dietary: { isVegetarian: true, isVegan: true },
    calories: 220,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950'
  },

  // Thai Spice
  {
    name: 'Pad Thai',
    description: 'Thai rice noodles with vegetables and peanuts.',
    price: 12.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 620,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e'
  },
  {
    name: 'Green Curry',
    description: 'Creamy Thai green curry with vegetables.',
    price: 13.99,
    category: 'main_course',
    dietary: { isSpicy: true },
    calories: 650,
    preparationTime: 18,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd'
  },
  {
    name: 'Thai Fried Rice',
    description: 'Fragrant fried rice with vegetables and egg.',
    price: 10.99,
    category: 'main_course',
    dietary: {},
    calories: 580,
    preparationTime: 12,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19'
  },
  {
    name: 'Tom Yum Soup',
    description: 'Spicy and sour Thai soup with herbs.',
    price: 8.99,
    category: 'appetizer',
    dietary: { isSpicy: true },
    calories: 250,
    preparationTime: 10,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554'
  },
  {
    name: 'Mango Sticky Rice',
    description: 'Sweet mango with coconut sticky rice.',
    price: 7.99,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 450,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1621293954908-907159247fc8'
  },

  // Mediterranean Grill
  {
    name: 'Chicken Shawarma',
    description: 'Tender seasoned chicken with fresh vegetables.',
    price: 11.99,
    category: 'main_course',
    dietary: {},
    calories: 580,
    preparationTime: 15,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783'
  },
  {
    name: 'Falafel Plate',
    description: 'Crispy falafel served with hummus and salad.',
    price: 10.99,
    category: 'main_course',
    dietary: { isVegetarian: true, isVegan: true },
    calories: 520,
    preparationTime: 12,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1593001874117-c99c800e3eb8'
  },
  {
    name: 'Greek Salad',
    description: 'Fresh cucumber, tomato, olives and feta.',
    price: 8.99,
    category: 'appetizer',
    dietary: { isVegetarian: true },
    calories: 320,
    preparationTime: 8,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999'
  },
  {
    name: 'Hummus Plate',
    description: 'Creamy chickpea hummus with warm pita.',
    price: 7.99,
    category: 'appetizer',
    dietary: { isVegetarian: true, isVegan: true },
    calories: 350,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1577805947697-89e18249d767'
  },
  {
    name: 'Grilled Chicken Plate',
    description: 'Grilled chicken with rice and Mediterranean salad.',
    price: 14.99,
    category: 'main_course',
    dietary: { isGlutenFree: true },
    calories: 680,
    preparationTime: 20,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435'
  },

  // Chennai Spice
  {
    name: 'Masala Dosa',
    description: 'Crispy dosa filled with spicy potato masala.',
    price: 8.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 450,
    preparationTime: 12,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976'
  },
  {
    name: 'Idli Sambar',
    description: 'Soft steamed idlis with hot sambar.',
    price: 7.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 350,
    preparationTime: 10,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc'
  },
  {
    name: 'Chicken Biryani',
    description: 'Traditional South Indian chicken biryani.',
    price: 13.99,
    category: 'main_course',
    dietary: { isSpicy: true },
    calories: 850,
    preparationTime: 25,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c'
  },
  {
    name: 'Paneer Dosa',
    description: 'Crispy dosa stuffed with spicy paneer.',
    price: 10.99,
    category: 'main_course',
    dietary: { isVegetarian: true },
    calories: 550,
    preparationTime: 15,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976'
  },
  {
    name: 'Medu Vada',
    description: 'Crispy South Indian lentil fritters.',
    price: 6.99,
    category: 'appetizer',
    dietary: { isVegetarian: true },
    calories: 380,
    preparationTime: 10,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950'
  },

  // Sweet & Cream
  {
    name: 'Chocolate Cake',
    description: 'Rich chocolate cake with creamy frosting.',
    price: 7.99,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 520,
    preparationTime: 5,
    isAvailable: true,
    isPopular: true,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587'
  },
  {
    name: 'Cheesecake',
    description: 'Creamy classic cheesecake with berry topping.',
    price: 8.99,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 480,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187'
  },
  {
    name: 'Belgian Waffles',
    description: 'Crispy waffles served with fresh berries.',
    price: 8.49,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 560,
    preparationTime: 8,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1562376552-0d160a2f238d'
  },
  {
    name: 'Strawberry Ice Cream',
    description: 'Creamy strawberry ice cream.',
    price: 5.99,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 300,
    preparationTime: 2,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb'
  },
  {
    name: 'Brownie',
    description: 'Warm chocolate brownie with rich chocolate flavor.',
    price: 6.49,
    category: 'dessert',
    dietary: { isVegetarian: true },
    calories: 430,
    preparationTime: 5,
    isAvailable: true,
    image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43'
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Restaurant.deleteMany();
    await FoodItem.deleteMany();

    console.log('Data cleared...');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`${createdUsers.length} users created`);

    const ownerUser = createdUsers.find(
      user => user.role === 'restaurant_owner'
    );

    // Add owner to every restaurant
    const restaurantsWithOwner = restaurants.map(restaurant => ({
      ...restaurant,
      owner: ownerUser._id
    }));

    const createdRestaurants = await Restaurant.create(
      restaurantsWithOwner
    );

    console.log(
      `${createdRestaurants.length} restaurants created`
    );

    // Connect food items with restaurants
    const foodItemsWithRestaurant = [];

    for (let i = 0; i < foodItems.length; i++) {
      const restaurantIndex = Math.floor(i / 5);

      foodItemsWithRestaurant.push({
        ...foodItems[i],
        restaurant: createdRestaurants[restaurantIndex]._id
      });
    }

    const createdFoodItems = await FoodItem.create(
      foodItemsWithRestaurant
    );

    console.log(
      `${createdFoodItems.length} food items created`
    );

    console.log('\n================================');
    console.log('DATABASE SEEDED SUCCESSFULLY');
    console.log('================================');

    console.log('\nTest Accounts:');
    console.log('Admin:    admin@gmail.com / password123');
    console.log('Owner:    owner@gmail.com / password123');
    console.log('Customer: john@gmail.com / password123');
    console.log('Delivery: delivery@gmail.com / password123');

    console.log('\nRestaurants:', createdRestaurants.length);
    console.log('Food Items:', createdFoodItems.length);

    process.exit(0);

  } catch (error) {
    console.error('SEED ERROR:', error);
    process.exit(1);
  }
};

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;