import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || '/';

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle login
  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log('LOGIN BUTTON CLICKED');
    console.log('Email:', formData.email);

    setLoading(true);

    try {
      const result = await login(
        formData.email,
        formData.password
      );

      console.log('LOGIN RESULT:', result);

      if (result.success) {
        console.log('Login successful. Redirecting...');
        navigate(from, { replace: true });
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">

        {/* Left Side */}
        <div className="auth-left">
          <div className="auth-branding">
            <h1>🍔 FoodieExpress</h1>
            <p>Delicious food delivered to your doorstep</p>
          </div>

          <div className="auth-features">
            <div className="feature">
              <span>⚡</span>
              <p>Fast Delivery</p>
            </div>

            <div className="feature">
              <span>🍽️</span>
              <p>1000+ Restaurants</p>
            </div>

            <div className="feature">
              <span>💰</span>
              <p>Best Deals</p>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="auth-right">
          <div className="auth-form-container">

            <h2>Welcome Back!</h2>
            <p className="auth-subtitle">
              Login to your account
            </p>

            <form
              onSubmit={handleSubmit}
              className="auth-form"
            >

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>

              {/* Password */}
              <div className="form-group">
                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="auth-btn"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>

            </form>

            <p className="auth-footer">
              Don't have an account?{' '}
              <Link to="/register">
                Sign Up
              </Link>
            </p>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;