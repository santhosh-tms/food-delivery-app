import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>🍔 FoodieExpress</h3>
            <p>Delicious food delivered to your doorstep. Order from the best restaurants in your city.</p>
          </div>
          
          <div className="footer-links">
            <h4>Quick Links</h4>
            <Link to="/">Home</Link>
            <Link to="/restaurants">Restaurants</Link>
            <Link to="/cart">Cart</Link>
            <Link to="/orders">My Orders</Link>
          </div>
          
          <div className="footer-links">
            <h4>Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Sign Up</Link>
            <Link to="/profile">Profile</Link>
          </div>
          
          <div className="footer-contact">
            <h4>Contact</h4>
            <p>📧 support@foodieexpress.com</p>
            <p>📞 +1 (555) 123-4567</p>
            <p>📍 123 Food Street, NY 10001</p>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>© 2026 FoodieExpress. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;