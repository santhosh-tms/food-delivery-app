import React from 'react';
import { Link } from 'react-router-dom';
import './RestaurantCard.css';

const RestaurantCard = ({ restaurant }) => {
  const { _id, name, cuisine, rating, totalReviews, deliveryTime, deliveryFee, images } = restaurant;

  return (
    <Link to={`/restaurant/${_id}`} className="restaurant-card">
      <div className="restaurant-image">
        <img 
          src={images?.[0] || 'https://via.placeholder.com/300x200?text=Restaurant'} 
          alt={name} 
        />
        <div className="delivery-badge">
          {deliveryTime?.min || 20}-{deliveryTime?.max || 60} min
        </div>
      </div>
      
      <div className="restaurant-info">
        <h3>{name}</h3>
        <p className="cuisine">{cuisine?.join(', ')}</p>
        
        <div className="restaurant-meta">
          <span className="rating">
            ⭐ {rating?.toFixed(1) || '0.0'} ({totalReviews || 0})
          </span>
          <span className="delivery-fee">
            {deliveryFee > 0 ? `$${deliveryFee} delivery` : 'Free delivery'}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default RestaurantCard;