import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import './AdminUsers.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.stats);
    } catch (error) {
      console.error('Failed to load stats');
    }
  };

  const handleRoleChange = async (userId, newRole, userName) => {
    if (!window.confirm(`Change ${userName}'s role to ${newRole.replace('_', ' ')}?`)) return;

    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      toast.success(`${userName} is now ${newRole.replace('_', ' ')}`);
      fetchUsers();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete ${userName}?`)) return;

    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted successfully');
      fetchUsers();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const getRoleColor = (role) => {
    const colors = {
      admin: '#e74c3c',
      restaurant_owner: '#f39c12',
      customer: '#27ae60',
      delivery_partner: '#3498db'
    };
    return colors[role] || '#666';
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-users-page">
      <div className="container">
        <h1>👑 Admin Panel - User Management</h1>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card total">
              <h3>{stats.totalUsers}</h3>
              <p>Total Users</p>
            </div>
            <div className="stat-card customers">
              <h3>{stats.customers}</h3>
              <p>Customers</p>
            </div>
            <div className="stat-card owners">
              <h3>{stats.owners}</h3>
              <p>Restaurant Owners</p>
            </div>
            <div className="stat-card delivery">
              <h3>{stats.delivery}</h3>
              <p>Delivery Partners</p>
            </div>
            <div className="stat-card admins">
              <h3>{stats.admins}</h3>
              <p>Admins</p>
            </div>
          </div>
        )}

        <div className="filters-bar">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="restaurant_owner">Restaurant Owners</option>
            <option value="delivery_partner">Delivery Partners</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div className="users-table-container">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Current Role</th>
                <th>Change To</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user._id}>
                  <td>
                    <div className="user-name">
                      <div className="avatar-circle-small">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>
                    <span 
                      className="role-badge"
                      style={{ backgroundColor: getRoleColor(user.role) + '20', color: getRoleColor(user.role) }}
                    >
                      {user.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <div className="role-buttons">
                      {user.role !== 'customer' && (
                        <button 
                          className="role-btn customer"
                          onClick={() => handleRoleChange(user._id, 'customer', user.name)}
                        >
                          Make Customer
                        </button>
                      )}
                      {user.role !== 'restaurant_owner' && (
                        <button 
                          className="role-btn owner"
                          onClick={() => handleRoleChange(user._id, 'restaurant_owner', user.name)}
                        >
                          Make Owner
                        </button>
                      )}
                      {user.role !== 'delivery_partner' && (
                        <button 
                          className="role-btn delivery"
                          onClick={() => handleRoleChange(user._id, 'delivery_partner', user.name)}
                        >
                          Make Delivery
                        </button>
                      )}
                      {user.role !== 'admin' && (
                        <button 
                          className="role-btn admin"
                          onClick={() => handleRoleChange(user._id, 'admin', user.name)}
                        >
                          Make Admin
                        </button>
                      )}
                    </div>
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDeleteUser(user._id, user.name)}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="no-results">
            <p>No users found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;