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

  const cuisines = [
    { name: 'All', icon: '🍽️' },
    { name: 'Indian', icon: '🍛' },
    { name: 'Pizza', icon: '🍕' },
    { name: 'Burger', icon: '🍔' },
    { name: 'Chinese', icon: '🥡' },
    { name: 'Mexican', icon: '🌮' },
    { name: 'Japanese', icon: '🍣' },
    { name: 'American', icon: '🍟' },
    { name: 'Thai', icon: '🍜' },
    { name: 'Mediterranean', icon: '🥗' }
  ];

  const foodCategories = [
    { name: 'Biryani', icon: '🍚' },
    { name: 'Pizza', icon: '🍕' },
    { name: 'Burgers', icon: '🍔' },
    { name: 'Chicken', icon: '🍗' },
    { name: 'Noodles', icon: '🍜' },
    { name: 'Desserts', icon: '🍰' },
    { name: 'South Indian', icon: '🥞' },
    { name: 'North Indian', icon: '🍛' }
  ];

  useEffect(() => {
    fetchRestaurants();
  }, [searchQuery, selectedCuisine]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);

      let url = '/restaurants?limit=8';

      if (searchQuery) {
        url += `&search=${encodeURIComponent(searchQuery)}`;
      }

      if (selectedCuisine && selectedCuisine !== 'All') {
        url += `&cuisine=${encodeURIComponent(selectedCuisine)}`;
      }

      const res = await api.get(url);

      console.log('Restaurant API Response:', res.data);

      setRestaurants(res.data.restaurants || []);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCuisineClick = (cuisine) => {
    setSelectedCuisine(cuisine === 'All' ? '' : cuisine);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRestaurants();
  };

  return (
    <div className="home-page">

      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <span className="hero-small-text">
            🍴 FOODIEEXPRESS
          </span>

          <h1>
            Discover the best food
            <br />
            <span>near you</span>
          </h1>

          <p>
            Order delicious food from your favourite restaurants
            and get it delivered to your doorstep.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <span className="search-location">📍</span>

            <input
              type="text"
              placeholder="Search for restaurant, cuisine or dish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <button type="submit">
              🔍 Search
            </button>
          </form>
        </div>
      </section>


      {/* ================= FOOD CATEGORIES ================= */}
      <section className="categories-section">
        <div className="container">

          <div className="section-title-row">
            <div>
              <span className="section-label">WHAT'S ON YOUR MIND?</span>
              <h2>Order your favourite food</h2>
            </div>
          </div>

          <div className="food-categories">
            {foodCategories.map((food) => (
              <button
                className="food-category"
                key={food.name}
                onClick={() => setSearchQuery(food.name)}
              >
                <div className="food-icon">
                  {food.icon}
                </div>
                <span>{food.name}</span>
              </button>
            ))}
          </div>

        </div>
      </section>


      {/* ================= CUISINE FILTER ================= */}
      <section className="cuisine-section">
        <div className="container">

          <div className="section-title-row">
            <div>
              <span className="section-label">EXPLORE</span>
              <h2>Browse by cuisine</h2>
            </div>
          </div>

          <div className="cuisine-buttons">
            {cuisines.map((cuisine) => (
              <button
                key={cuisine.name}
                className={`cuisine-btn ${
                  (selectedCuisine === '' && cuisine.name === 'All') ||
                  selectedCuisine === cuisine.name
                    ? 'active'
                    : ''
                }`}
                onClick={() => handleCuisineClick(cuisine.name)}
              >
                <span>{cuisine.icon}</span>
                {cuisine.name}
              </button>
            ))}
          </div>

        </div>
      </section>


      {/* ================= OFFER BANNERS ================= */}
      <section className="offers-section">
        <div className="container">

          <div className="offers-grid">

            <div className="offer-card offer-one">
              <div>
                <span>EXCLUSIVE OFFER</span>
                <h3>Get 20% OFF</h3>
                <p>On your first order</p>
                <button>ORDER NOW →</button>
              </div>

              <div className="offer-food">
                🍔
              </div>
            </div>

            <div className="offer-card offer-two">
              <div>
                <span>FOODIE DEAL</span>
                <h3>Free Delivery</h3>
                <p>On selected restaurants</p>
                <button>EXPLORE →</button>
              </div>

              <div className="offer-food">
                🍕
              </div>
            </div>

          </div>

        </div>
      </section>


      {/* ================= RESTAURANTS ================= */}
      <section className="restaurants-section">
        <div className="container">

          <div className="section-header">
            <div>
              <span className="section-label">TOP PICKS FOR YOU</span>
              <h2>Popular restaurants</h2>
            </div>

            <Link
              to="/restaurants"
              className="view-all"
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="restaurants-grid">

              {restaurants.length > 0 ? (
                restaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant._id}
                    restaurant={restaurant}
                  />
                ))
              ) : (
                <div className="no-results">
                  <div>🍽️</div>
                  <h3>No restaurants found</h3>
                  <p>
                    Try searching for another restaurant or cuisine.
                  </p>

                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCuisine('');
                    }}
                  >
                    Show all restaurants
                  </button>
                </div>
              )}

            </div>
          )}

        </div>
      </section>


      {/* ================= WHY CHOOSE US ================= */}
      <section className="features">

        <div className="container">

          <div className="features-heading">
            <span className="section-label">WHY FOODIEEXPRESS?</span>
            <h2>Everything you need for a great meal</h2>
            <p>
              From your favourite restaurant to your doorstep,
              we make food delivery simple and enjoyable.
            </p>
          </div>

          <div className="features-grid">

            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Fast Delivery</h3>
              <p>
                Get your favourite food delivered quickly
                and safely.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🍽️</div>
              <h3>Wide Variety</h3>
              <p>
                Discover restaurants and dishes from
                different cuisines.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h3>Best Prices</h3>
              <p>
                Enjoy amazing deals and affordable
                delivery options.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Top Rated</h3>
              <p>
                Find highly rated restaurants loved
                by our customers.
              </p>
            </div>

          </div>

        </div>

      </section>


      {/* ================= BOTTOM CTA ================= */}
      <section className="bottom-cta">

        <div className="bottom-cta-content">

          <div>
            <span>HUNGRY?</span>
            <h2>Your favourite food is just a click away.</h2>
            <p>
              Discover great restaurants and order something delicious today.
            </p>
          </div>

          <Link to="/restaurants">
            Explore Restaurants →
          </Link>

        </div>

      </section>

    </div>
  );
};

export default Home;