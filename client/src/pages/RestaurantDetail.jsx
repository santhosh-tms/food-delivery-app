import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import FoodItemCard from '../components/FoodItemCard';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './RestaurantDetail.css';

const RestaurantDetail = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    fetchRestaurantDetails();
  }, [id]);

  const fetchRestaurantDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/restaurants/${id}`);
      setRestaurant(res.data.restaurant);
      setMenuItems(res.data.menuItems);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(menuItems.map(item => item.category))];

  const filteredItems = activeCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === activeCategory);

  if (loading) return <LoadingSpinner />;

  if (!restaurant) return <div className="container"><p>Restaurant not found</p></div>;

  return (
    <div className="restaurant-detail">
      {/* Restaurant Header */}
      <div className="restaurant-header">
        <div className="restaurant-cover">
          <img 
            src={restaurant.images?.[0] || 'https://via.placeholder.com/1200x400?text=Restaurant'} 
            alt={restaurant.name} 
          />
        </div>
        <div className="restaurant-header-info container">
          <h1>{restaurant.name}</h1>
          <div className="restaurant-meta-detail">
            <span>⭐ {restaurant.rating?.toFixed(1)} ({restaurant.totalReviews} reviews)</span>
            <span>•</span>
            <span>{restaurant.cuisine?.join(', ')}</span>
            <span>•</span>
            <span>{restaurant.deliveryTime?.min}-{restaurant.deliveryTime?.max} min</span>
            <span>•</span>
            <span>${restaurant.deliveryFee || 0} delivery</span>
          </div>
          <p className="restaurant-description">{restaurant.description}</p>
          <div className="restaurant-address">
            📍 {restaurant.address?.street}, {restaurant.address?.city}, {restaurant.address?.state}
          </div>
        </div>
      </div>

      {/* Menu Section */}
      <div className="menu-section container">
        <h2>Menu</h2>
        
        {/* Category Filter */}
        <div className="category-tabs">
          {categories.map(cat => (
            <button
              key={cat}
              className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1).replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="menu-grid">
          {filteredItems.map(item => (
            <FoodItemCard key={item._id} foodItem={item} restaurantId={id} />
          ))}
        </div>

        {filteredItems.length === 0 && (
          <p className="no-items">No items in this category</p>
        )}
      </div>
    </div>
  );
};

export default RestaurantDetail;