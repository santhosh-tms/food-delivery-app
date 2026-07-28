import React, { useState, useEffect } from 'react';
import RestaurantCard from '../components/RestaurantCard';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './Restaurants.css';

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    cuisine: '',
    sort: '',
    page: 1
  });

  const [pagination, setPagination] = useState({});

  const cuisines = [
    'Italian',
    'Chinese',
    'Indian',
    'Mexican',
    'Japanese',
    'American',
    'Thai',
    'Mediterranean',
    'Korean',
    'Pizza',
    'Burger',
    'Biryani'
  ];

  useEffect(() => {
    fetchRestaurants();
  }, [filters]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);

      let url = `/restaurants?page=${filters.page}&limit=12`;

      if (filters.search) {
        url += `&search=${encodeURIComponent(filters.search)}`;
      }

      if (filters.cuisine) {
        url += `&cuisine=${encodeURIComponent(filters.cuisine)}`;
      }

      if (filters.sort) {
        url += `&sort=${filters.sort}`;
      }

      const res = await api.get(url);

      console.log('Restaurants:', res.data);

      setRestaurants(res.data.restaurants || []);

      setPagination({
        currentPage: res.data.currentPage || 1,
        totalPages: res.data.totalPages || 1
      });

    } catch (error) {
      console.error('Error fetching restaurants:', error);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      cuisine: '',
      sort: '',
      page: 1
    });
  };

  return (
    <div className="restaurants-page">

      {/* ================= HEADER ================= */}

      <section className="restaurants-header">
        <div className="container">

          <span className="section-label">
            FOODIEEXPRESS
          </span>

          <h1>Discover great restaurants</h1>

          <p>
            Explore delicious food from the best restaurants
            around you.
          </p>

        </div>
      </section>


      {/* ================= FILTERS ================= */}

      <div className="container">

        <section className="filters-section">

          <div className="search-wrapper">
            <span>🔍</span>

            <input
              type="text"
              placeholder="Search restaurants, cuisines..."
              value={filters.search}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  search: e.target.value,
                  page: 1
                })
              }
            />
          </div>

          <div className="filter-controls">

            <select
              value={filters.cuisine}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  cuisine: e.target.value,
                  page: 1
                })
              }
            >
              <option value="">🍽️ All Cuisines</option>

              {cuisines.map((cuisine) => (
                <option
                  key={cuisine}
                  value={cuisine}
                >
                  {cuisine}
                </option>
              ))}
            </select>


            <select
              value={filters.sort}
              onChange={(e) =>
                setFilters({
                  ...filters,
                  sort: e.target.value,
                  page: 1
                })
              }
            >
              <option value="">↕ Sort By</option>
              <option value="rating">⭐ Highest Rated</option>
              <option value="deliveryTime">⚡ Fastest Delivery</option>
              <option value="name">🔤 Name A-Z</option>
            </select>

            {(filters.search ||
              filters.cuisine ||
              filters.sort) && (

              <button
                className="clear-btn"
                onClick={clearFilters}
              >
                Clear
              </button>

            )}

          </div>

        </section>


        {/* ================= ACTIVE FILTER ================= */}

        <div className="results-header">

          <div>
            <h2>
              {filters.cuisine
                ? `${filters.cuisine} Restaurants`
                : 'Restaurants near you'}
            </h2>

            {!loading && (
              <p>
                {restaurants.length} restaurants available
              </p>
            )}
          </div>

          <span className="result-badge">
            {pagination.totalPages > 0
              ? `Page ${pagination.currentPage} of ${pagination.totalPages}`
              : 'No results'}
          </span>

        </div>


        {/* ================= RESTAURANTS ================= */}

        {loading ? (

          <div className="loading-container">
            <LoadingSpinner />
          </div>

        ) : (

          <>

            {restaurants.length > 0 ? (

              <div className="restaurants-grid">

                {restaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant._id}
                    restaurant={restaurant}
                  />
                ))}

              </div>

            ) : (

              <div className="no-results">

                <div className="no-results-icon">
                  🍽️
                </div>

                <h2>
                  No restaurants found
                </h2>

                <p>
                  We couldn't find restaurants matching
                  your search.
                </p>

                <button
                  onClick={clearFilters}
                >
                  Show All Restaurants
                </button>

              </div>

            )}


            {/* ================= PAGINATION ================= */}

            {pagination.totalPages > 1 && (

              <div className="pagination">

                <button
                  disabled={pagination.currentPage === 1}
                  onClick={() =>
                    setFilters({
                      ...filters,
                      page: filters.page - 1
                    })
                  }
                >
                  ← Previous
                </button>

                <div className="page-number">
                  {pagination.currentPage}
                </div>

                <span>
                  of {pagination.totalPages}
                </span>

                <button
                  disabled={
                    pagination.currentPage ===
                    pagination.totalPages
                  }
                  onClick={() =>
                    setFilters({
                      ...filters,
                      page: filters.page + 1
                    })
                  }
                >
                  Next →
                </button>

              </div>

            )}

          </>

        )}

      </div>

    </div>
  );
};

export default Restaurants;