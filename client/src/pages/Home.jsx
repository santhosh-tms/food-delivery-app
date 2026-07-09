import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './Home.css';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('');

  const cuisines = ['All', 'Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'American', 'Thai', 'Mediterranean'];

  useEffect(() => {
    fetchRestaurants();
  }, [searchQuery, selectedCuisine]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      let url = '/restaurants?limit=8';
      if (searchQuery) url += `&search=${searchQuery}`;
      if (selectedCuisine && selectedCuisine !== 'All') url += `&cuisine=${selectedCuisine}`;
      
      const res = await api.get(url);
      console.log("Restaurant API Response:", res.data);
      setRestaurants(res.data.restaurants);
      console.log("Restaurants:", res.data.restaurants);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Craving Something Delicious?</h1>
          <p>Order from the best restaurants near you</p>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search restaurants, cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button onClick={fetchRestaurants}>🔍</button>
          </div>
        </div>
      </section>

      {/* Cuisine Filter */}
      <section className="cuisine-filter">
        <div className="container">
          <h2>Explore by Cuisine</h2>
          <div className="cuisine-buttons">
            {cuisines.map(cuisine => (
              <button
                key={cuisine}
                className={`cuisine-btn ${selectedCuisine === cuisine ? 'active' : ''}`}
                onClick={() => setSelectedCuisine(cuisine === 'All' ? '' : cuisine)}
              >
                {cuisine}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurants Grid */}
      <section className="restaurants-section">
        <div className="container">
          <div className="section-header">
            <h2>Popular Restaurants</h2>
            <Link to="/restaurants" className="view-all">View All →</Link>
          </div>
          
          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="restaurants-grid">
              {restaurants.length > 0 ? (
                restaurants.map(restaurant => (
                  <RestaurantCard key={restaurant._id} restaurant={restaurant} />
                ))
              ) : (
                <p className="no-results">No restaurants found</p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2>Why Choose FoodieExpress?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Fast Delivery</h3>
              <p>Get your food delivered in 30 minutes or less</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🍽️</div>
              <h3>Wide Variety</h3>
              <p>Choose from 1000+ restaurants and cuisines</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Best Prices</h3>
              <p>Exclusive deals and discounts every day</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Top Rated</h3>
              <p>Only the best restaurants with high ratings</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;