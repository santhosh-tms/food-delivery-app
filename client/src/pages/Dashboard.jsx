import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isOwner = user?.role === 'restaurant_owner';

  const [restaurants, setRestaurants] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('restaurants');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [allUsers, setAllUsers] = useState([]); // For admin only

  const [restaurantForm, setRestaurantForm] = useState({
    name: '',
    description: '',
    cuisine: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    deliveryFee: 0,
    minimumOrder: 0
  });

  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: '',
    originalPrice: '',
    category: 'main_course',
    restaurant: '',
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    isSpicy: false,
    calories: '',
    preparationTime: ''
  });

  // Fetch data based on role
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      if (isAdmin) {
        // ADMIN: Fetch ALL data
        const [resRestaurants, resFoodItems, resOrders] = await Promise.all([
          api.get('/restaurants?limit=100'),
          api.get('/food-items?limit=100'),
          api.get('/orders') // Admin sees all orders
        ]);
        setRestaurants(resRestaurants.data.restaurants);
        setFoodItems(resFoodItems.data.foodItems);
        setOrders(resOrders.data.orders || []);
      } 
      else if (isOwner) {
        // RESTAURANT OWNER: Fetch ONLY their data
        const [resRestaurants, resFoodItems, resOrders] = await Promise.all([
          api.get('/restaurants/my-restaurants'),
          api.get('/food-items/my-items'),
          api.get('/orders/my-restaurant-orders')
        ]);
        setRestaurants(resRestaurants.data.restaurants);
        setFoodItems(resFoodItems.data.foodItems);
        setOrders(resOrders.data.orders || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRestaurantSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...restaurantForm,
        cuisine: restaurantForm.cuisine.split(',').map(c => c.trim()),
        address: {
          street: restaurantForm.street,
          city: restaurantForm.city,
          state: restaurantForm.state,
          zipCode: restaurantForm.zipCode
        }
      };

      if (editingItem) {
        // Check ownership before update
        await api.put(`/restaurants/${editingItem._id}`, data);
        toast.success('Restaurant updated!');
      } else {
        await api.post('/restaurants', data);
        toast.success('Restaurant created!');
      }

      setShowForm(false);
      setEditingItem(null);
      resetForms();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleFoodSubmit = async (e) => {
    e.preventDefault();
    try {
      // Owners can only add food to THEIR restaurants
      if (isOwner && !isAdmin) {
        const restaurant = restaurants.find(r => r._id === foodForm.restaurant);
        if (!restaurant) {
          toast.error('You can only add items to your own restaurants');
          return;
        }
      }

      const data = {
        ...foodForm,
        price: parseFloat(foodForm.price),
        originalPrice: foodForm.originalPrice ? parseFloat(foodForm.originalPrice) : undefined,
        calories: foodForm.calories ? parseInt(foodForm.calories) : undefined,
        preparationTime: foodForm.preparationTime ? parseInt(foodForm.preparationTime) : undefined,
        dietary: {
          isVegetarian: foodForm.isVegetarian,
          isVegan: foodForm.isVegan,
          isGlutenFree: foodForm.isGlutenFree,
          isSpicy: foodForm.isSpicy
        }
      };

      if (editingItem) {
        await api.put(`/food-items/${editingItem._id}`, data);
        toast.success('Food item updated!');
      } else {
        await api.post('/food-items', data);
        toast.success('Food item added!');
      }

      setShowForm(false);
      setEditingItem(null);
      resetForms();
      fetchDashboardData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const resetForms = () => {
    setRestaurantForm({
      name: '',
      description: '',
      cuisine: '',
      phone: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      deliveryFee: 0,
      minimumOrder: 0
    });
    setFoodForm({
      name: '',
      description: '',
      price: '',
      originalPrice: '',
      category: 'main_course',
      restaurant: '',
      isVegetarian: false,
      isVegan: false,
      isGlutenFree: false,
      isSpicy: false,
      calories: '',
      preparationTime: ''
    });
  };

  const handleDelete = async (type, id) => {
    if (!window.confirm('Are you sure you want to delete this?')) return;
    
    try {
      await api.delete(`/${type === 'restaurant' ? 'restaurants' : 'food-items'}/${id}`);
      toast.success('Deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Delete failed - you may not have permission');
    }
  };

  const handleEdit = (type, item) => {
    setEditingItem(item);
    setShowForm(true);
    
    if (type === 'restaurant') {
      setRestaurantForm({
        name: item.name,
        description: item.description || '',
        cuisine: item.cuisine?.join(', ') || '',
        phone: item.phone,
        street: item.address?.street || '',
        city: item.address?.city || '',
        state: item.address?.state || '',
        zipCode: item.address?.zipCode || '',
        deliveryFee: item.deliveryFee || 0,
        minimumOrder: item.minimumOrder || 0
      });
    } else {
      setFoodForm({
        name: item.name,
        description: item.description || '',
        price: item.price,
        originalPrice: item.originalPrice || '',
        category: item.category,
        restaurant: item.restaurant?._id || item.restaurant,
        isVegetarian: item.dietary?.isVegetarian || false,
        isVegan: item.dietary?.isVegan || false,
        isGlutenFree: item.dietary?.isGlutenFree || false,
        isSpicy: item.dietary?.isSpicy || false,
        calories: item.calories || '',
        preparationTime: item.preparationTime || ''
      });
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      toast.success('Status updated');
      fetchDashboardData();
    } catch (error) {
      toast.error('Update failed - you may not have permission');
    }
  };

  const getStatusOptions = (currentStatus) => {
    const allStatuses = ['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled'];
    const currentIndex = allStatuses.indexOf(currentStatus);
    return allStatuses.slice(currentIndex);
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffa502',
      confirmed: '#3498db',
      preparing: '#9b59b6',
      ready_for_pickup: '#e67e22',
      out_for_delivery: '#1abc9c',
      delivered: '#2ecc71',
      cancelled: '#e74c3c'
    };
    return colors[status] || '#666';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <h1>
            {isAdmin ? 'Admin Dashboard' : 'Restaurant Dashboard'}
            <span className="role-badge">{user?.role?.replace('_', ' ')}</span>
          </h1>
          <button 
            className="add-btn"
            onClick={() => { setShowForm(true); setEditingItem(null); resetForms(); }}
          >
            + {activeTab === 'restaurants' ? 'Add Restaurant' : activeTab === 'menu' ? 'Add Food Item' : 'Refresh'}
          </button>
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button 
            className={activeTab === 'restaurants' ? 'active' : ''}
            onClick={() => setActiveTab('restaurants')}
          >
            {isAdmin ? 'All Restaurants' : 'My Restaurants'} ({restaurants.length})
          </button>
          <button 
            className={activeTab === 'menu' ? 'active' : ''}
            onClick={() => setActiveTab('menu')}
          >
            {isAdmin ? 'All Menu Items' : 'My Menu'} ({foodItems.length})
          </button>
          <button 
            className={activeTab === 'orders' ? 'active' : ''}
            onClick={() => setActiveTab('orders')}
          >
            {isAdmin ? 'All Orders' : 'My Orders'} ({orders.length})
          </button>
        </div>

        {/* Info Banner */}
        <div className="info-banner">
          {isOwner && !isAdmin && (
            <p>🔒 You can only manage your own restaurants and food items</p>
          )}
          {isAdmin && (
            <p>👑 Admin Mode: Full access to all restaurants, food items, and orders</p>
          )}
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingItem ? 'Edit' : 'Add'} {activeTab === 'restaurants' ? 'Restaurant' : 'Food Item'}</h2>
                <button className="close-btn" onClick={() => setShowForm(false)}>×</button>
              </div>
              
              {activeTab === 'restaurants' ? (
                <form onSubmit={handleRestaurantSubmit} className="dashboard-form">
                  <div className="form-group">
                    <label>Restaurant Name *</label>
                    <input value={restaurantForm.name} onChange={(e) => setRestaurantForm({...restaurantForm, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea value={restaurantForm.description} onChange={(e) => setRestaurantForm({...restaurantForm, description: e.target.value})} rows="3" />
                  </div>
                  <div className="form-group">
                    <label>Cuisine (comma separated) *</label>
                    <input value={restaurantForm.cuisine} onChange={(e) => setRestaurantForm({...restaurantForm, cuisine: e.target.value})} placeholder="Italian, Pizza, Pasta" required />
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input value={restaurantForm.phone} onChange={(e) => setRestaurantForm({...restaurantForm, phone: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Street Address *</label>
                    <input value={restaurantForm.street} onChange={(e) => setRestaurantForm({...restaurantForm, street: e.target.value})} required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>City *</label>
                      <input value={restaurantForm.city} onChange={(e) => setRestaurantForm({...restaurantForm, city: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>State *</label>
                      <input value={restaurantForm.state} onChange={(e) => setRestaurantForm({...restaurantForm, state: e.target.value})} required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>ZIP Code *</label>
                    <input value={restaurantForm.zipCode} onChange={(e) => setRestaurantForm({...restaurantForm, zipCode: e.target.value})} required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Delivery Fee ($)</label>
                      <input type="number" value={restaurantForm.deliveryFee} onChange={(e) => setRestaurantForm({...restaurantForm, deliveryFee: e.target.value})} min="0" step="0.01" />
                    </div>
                    <div className="form-group">
                      <label>Minimum Order ($)</label>
                      <input type="number" value={restaurantForm.minimumOrder} onChange={(e) => setRestaurantForm({...restaurantForm, minimumOrder: e.target.value})} min="0" step="0.01" />
                    </div>
                  </div>
                  <button type="submit" className="submit-btn">
                    {editingItem ? 'Update' : 'Create'} Restaurant
                  </button>
                </form>
              ) : (
                <form onSubmit={handleFoodSubmit} className="dashboard-form">
                  <div className="form-group">
                    <label>Food Name *</label>
                    <input value={foodForm.name} onChange={(e) => setFoodForm({...foodForm, name: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea value={foodForm.description} onChange={(e) => setFoodForm({...foodForm, description: e.target.value})} rows="2" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Price ($) *</label>
                      <input type="number" value={foodForm.price} onChange={(e) => setFoodForm({...foodForm, price: e.target.value})} min="0" step="0.01" required />
                    </div>
                    <div className="form-group">
                      <label>Original Price ($)</label>
                      <input type="number" value={foodForm.originalPrice} onChange={(e) => setFoodForm({...foodForm, originalPrice: e.target.value})} min="0" step="0.01" />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Category *</label>
                      <select value={foodForm.category} onChange={(e) => setFoodForm({...foodForm, category: e.target.value})}>
                        <option value="appetizer">Appetizer</option>
                        <option value="main_course">Main Course</option>
                        <option value="dessert">Dessert</option>
                        <option value="beverage">Beverage</option>
                        <option value="snack">Snack</option>
                        <option value="salad">Salad</option>
                        <option value="soup">Soup</option>
                        <option value="breakfast">Breakfast</option>
                        <option value="combo">Combo</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Restaurant *</label>
                      <select value={foodForm.restaurant} onChange={(e) => setFoodForm({...foodForm, restaurant: e.target.value})} required>
                        <option value="">Select Restaurant</option>
                        {/* Owners only see their restaurants, Admin sees all */}
                        {restaurants.map(r => (
                          <option key={r._id} value={r._id}>{r.name} {isAdmin ? `(Owner: ${r.owner?.name || 'Unknown'})` : ''}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Calories</label>
                      <input type="number" value={foodForm.calories} onChange={(e) => setFoodForm({...foodForm, calories: e.target.value})} min="0" />
                    </div>
                    <div className="form-group">
                      <label>Prep Time (min)</label>
                      <input type="number" value={foodForm.preparationTime} onChange={(e) => setFoodForm({...foodForm, preparationTime: e.target.value})} min="0" />
                    </div>
                  </div>
                  <div className="form-group checkbox-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={foodForm.isVegetarian} onChange={(e) => setFoodForm({...foodForm, isVegetarian: e.target.checked})} />
                      Vegetarian
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={foodForm.isVegan} onChange={(e) => setFoodForm({...foodForm, isVegan: e.target.checked})} />
                      Vegan
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={foodForm.isGlutenFree} onChange={(e) => setFoodForm({...foodForm, isGlutenFree: e.target.checked})} />
                      Gluten Free
                    </label>
                    <label className="checkbox-label">
                      <input type="checkbox" checked={foodForm.isSpicy} onChange={(e) => setFoodForm({...foodForm, isSpicy: e.target.checked})} />
                      Spicy
                    </label>
                  </div>
                  <button type="submit" className="submit-btn">
                    {editingItem ? 'Update' : 'Add'} Food Item
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Restaurants Tab */}
        {activeTab === 'restaurants' && (
          <div className="dashboard-grid">
            {restaurants.length === 0 ? (
              <div className="empty-state">
                <p>{isAdmin ? 'No restaurants in system.' : 'You have no restaurants yet. Create your first restaurant!'}</p>
              </div>
            ) : (
              restaurants.map(restaurant => (
                <div key={restaurant._id} className="dashboard-card">
                  <div className="card-image">
                    <img src={restaurant.images?.[0] || 'https://via.placeholder.com/300x200?text=Restaurant'} alt={restaurant.name} />
                  </div>
                  <div className="card-content">
                    <h3>{restaurant.name}</h3>
                    {isAdmin && <p className="owner-info">👤 Owner: {restaurant.owner?.name || 'Unknown'}</p>}
                    <p className="cuisine">{restaurant.cuisine?.join(', ')}</p>
                    <p className="meta">⭐ {restaurant.rating?.toFixed(1)} | {restaurant.isOpen ? '🟢 Open' : '🔴 Closed'}</p>
                    <div className="card-actions">
                      <button onClick={() => handleEdit('restaurant', restaurant)}>Edit</button>
                      <button className="delete" onClick={() => handleDelete('restaurant', restaurant._id)}>Delete</button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Menu Items Tab */}
        {activeTab === 'menu' && (
          <div className="dashboard-table-container">
            {foodItems.length === 0 ? (
              <div className="empty-state">
                <p>{isAdmin ? 'No food items in system.' : 'You have no menu items yet. Add your first item!'}</p>
              </div>
            ) : (
              <table className="dashboard-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Restaurant</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Dietary</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foodItems.map(item => (
                    <tr key={item._id}>
                      <td>
                        <div className="food-name-cell">
                          <img src={item.image || 'https://via.placeholder.com/40?text=F'} alt={item.name} />
                          <span>{item.name}</span>
                        </div>
                      </td>
                      <td>{item.restaurant?.name || restaurants.find(r => r._id === item.restaurant)?.name || 'Unknown'}</td>
                      <td>{item.category?.replace('_', ' ')}</td>
                      <td>${item.price?.toFixed(2)}</td>
                      <td>
                        <div className="dietary-tags-small">
                          {item.dietary?.isVegetarian && <span className="tag veg">V</span>}
                          {item.dietary?.isVegan && <span className="tag vegan">VG</span>}
                          {item.dietary?.isGlutenFree && <span className="tag gf">GF</span>}
                          {item.dietary?.isSpicy && <span className="tag spicy">🌶</span>}
                        </div>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button onClick={() => { setActiveTab('menu'); handleEdit('food', item); }}>Edit</button>
                          <button className="delete" onClick={() => handleDelete('food', item._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="orders-table-container">
            {orders.length === 0 ? (
              <div className="empty-state">
                <p>{isAdmin ? 'No orders in system.' : 'No orders for your restaurants yet.'}</p>
              </div>
            ) : (
              <table className="dashboard-table orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    {isAdmin && <th>Restaurant</th>}
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order._id}>
                      <td>#{order._id.slice(-8).toUpperCase()}</td>
                      {isAdmin && <td>{order.restaurant?.name}</td>}
                      <td>{order.user?.name}</td>
                      <td>{order.items.length} items</td>
                      <td>${order.totalAmount?.toFixed(2)}</td>
                      <td>
                        <span 
                          className="status-pill"
                          style={{ 
                            backgroundColor: getStatusColor(order.orderStatus) + '20',
                            color: getStatusColor(order.orderStatus)
                          }}
                        >
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>
                        <select 
                          value={order.orderStatus}
                          onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                          className="status-select"
                        >
                          {getStatusOptions(order.orderStatus).map(status => (
                            <option key={status} value={status}>
                              {status.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;