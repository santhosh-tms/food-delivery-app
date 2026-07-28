import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    role: 'customer'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    const result = await register({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      role: formData.role
    });

    if (result.success) {
      toast.success(`Account created! You are registered as ${formData.role.replace('_', ' ')}`);
      navigate('/');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-left">
          <div className="auth-branding">
            <h1>🍔 FoodieExpress</h1>
            <p>Join thousands of food lovers</p>
          </div>
          <div className="auth-features">
            <div className="feature">
              <span>🍽️</span>
              <p>Order from 1000+ restaurants</p>
            </div>
            <div className="feature">
              <span>⚡</span>
              <p>Fast delivery to your door</p>
            </div>
            <div className="feature">
              <span>🔒</span>
              <p>Secure payments</p>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-container">
            <h2>Create Account</h2>
            <p className="auth-subtitle">Use any email - Gmail, Yahoo, Outlook, etc.</p>

            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="yourname@gmail.com"
                  required
                />
                <small className="input-hint">Any email works: Gmail, Yahoo, Outlook, etc.</small>
              </div>

              <div className="form-group">
  <label>Phone Number</label>

  <div className="phone-input-group">
    <select
      name="countryCode"
      value={formData.countryCode}
      onChange={handleChange}
      className="country-code"
    >
      <option value="+91">🇮🇳 +91</option>
      <option value="+1">🇺🇸 +1</option>
      <option value="+44">🇬🇧 +44</option>
      <option value="+61">🇦🇺 +61</option>
      <option value="+81">🇯🇵 +81</option>
      <option value="+86">🇨🇳 +86</option>
      <option value="+971">🇦🇪 +971</option>
      <option value="+65">🇸🇬 +65</option>
      <option value="+94">🇱🇰 +94</option>
    </select>

    <input
      type="tel"
      name="phone"
      value={formData.phone}
      onChange={handleChange}
      placeholder="9876543210"
      maxLength="15"
      required
    />
  </div>
</div>

              <div className="form-group">
                <label>I want to *</label>
                <select 
                  name="role" 
                  value={formData.role} 
                  onChange={handleChange}
                  className="role-select"
                >
                  <option value="customer">Order Food (Customer)</option>
                  <option value="restaurant_owner">Sell Food (Restaurant Owner)</option>
                  <option value="delivery_partner">Deliver Food (Delivery Partner)</option>
                </select>
                <small className="input-hint">Choose what you want to do. This can be changed by admin later.</small>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="auth-btn" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <p className="auth-footer">
              Already have an account? <Link to="/login">Login</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;