import React from 'react';
import { Link } from 'react-router-dom';
import './NotFound.css';

const NotFound = () => {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <div className="not-found-icon">🍕</div>
        <h1>404</h1>
        <h2>Oops! Page Not Found</h2>
        <p>The page you're looking for seems to have been eaten.</p>
        <Link to="/" className="home-btn">Go Back Home</Link>
      </div>
    </div>
  );
};

export default NotFound;