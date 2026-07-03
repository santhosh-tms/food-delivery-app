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

  const cuisines = ['Italian', 'Chinese', 'Indian', 'Mexican', 'Japanese', 'American', 'Thai', 'Mediterranean', 'Korean'];

  useEffect(() => {
    fetchRestaurants();
  }, [filters]);

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      let url = `/restaurants?page=${filters.page}&limit=12`;
      if (filters.search) url += `&search=${filters.search}`;
      if (filters.cuisine) url += `&cuisine=${filters.cuisine}`;
      if (filters.sort) url += `&sort=${filters.sort}`;

      const res = await api.get(url);
      setRestaurants(res.data.restaurants);
      setPagination({
        currentPage: res.data.currentPage,
        totalPages: res.data.totalPages
      });
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="restaurants-page">
      <div className="container">
        <h1>All Restaurants</h1>
        
        {/* Filters */}
        <div className="filters-bar">
          <input
            type="text"
            placeholder="Search restaurants..."
            value={filters.search}
            onChange={(e) => setFilters({...filters, search: e.target.value, page: 1})}
            className="search-input"
          />
          
          <select
            value={filters.cuisine}
            onChange={(e) => setFilters({...filters, cuisine: e.target.value, page: 1})}
            className="filter-select"
          >
            <option value="">All Cuisines</option>
            {cuisines.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          
          <select
            value={filters.sort}
            onChange={(e) => setFilters({...filters, sort: e.target.value})}
            className="filter-select"
          >
            <option value="">Sort By</option>
            <option value="rating">Highest Rated</option>
            <option value="deliveryTime">Fastest Delivery</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>

        {/* Results */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            <div className="restaurants-grid">
              {restaurants.map(restaurant => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
              ))}
            </div>
            
            {restaurants.length === 0 && (
              <p className="no-results">No restaurants found matching your criteria</p>
            )}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="pagination">
                <button
                  disabled={pagination.currentPage === 1}
                  onClick={() => setFilters({...filters, page: filters.page - 1})}
                >
                  Previous
                </button>
                <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
                <button
                  disabled={pagination.currentPage === pagination.totalPages}
                  onClick={() => setFilters({...filters, page: filters.page + 1})}
                >
                  Next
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