import React from 'react';
import { Link } from 'react-router-dom';
import './RestaurantCard.css';

const RestaurantCard = ({ restaurant }) => {
  const {
    _id,
    name,
    cuisine,
    rating,
    totalReviews,
    deliveryTime,
    deliveryFee,
    images,
    isOpen
  } = restaurant;

  // Fallback image if database image is missing
  const fallbackImage =
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80';

  const restaurantImage =
    images && images.length > 0 && images[0]
      ? images[0]
      : fallbackImage;

  const ratingValue = rating ? Number(rating).toFixed(1) : '4.0';

  return (
    <Link
      to={`/restaurant/${_id}`}
      className="restaurant-card"
    >

      {/* ================= IMAGE ================= */}

      <div className="restaurant-image">

        <img
          src={restaurantImage}
          alt={name}
          loading="lazy"
          onError={(e) => {
            e.target.src = fallbackImage;
          }}
        />

        {/* Gradient overlay */}
        <div className="image-overlay"></div>


        {/* Discount badge */}

        <div className="discount-badge">
          20% OFF
        </div>


        {/* Open / Closed */}

        <div className={`status-badge ${isOpen === false ? 'closed' : ''}`}>
          {isOpen === false ? 'Closed' : 'OPEN'}
        </div>


        {/* Delivery time */}

        <div className="delivery-badge">
          ⚡ {deliveryTime?.min || 20}-
          {deliveryTime?.max || 60} min
        </div>

      </div>


      {/* ================= INFORMATION ================= */}

      <div className="restaurant-info">

        <div className="restaurant-title-row">

          <h3>{name}</h3>

          <div className="rating-badge">
            ⭐ {ratingValue}
          </div>

        </div>


        <p className="cuisine">
          {cuisine?.length
            ? cuisine.slice(0, 3).join(' • ')
            : 'Multi Cuisine'}
        </p>


        <div className="restaurant-meta">

          <span className="reviews">
            {totalReviews || 0} reviews
          </span>

          <span className="dot">
            •
          </span>

          <span className="delivery-fee">
            {deliveryFee > 0
              ? `$${Number(deliveryFee).toFixed(2)} delivery`
              : 'Free delivery'}
          </span>

        </div>


        <div className="card-footer">

          <span>
            🍽️ Fresh Food
          </span>

          <span>
            🛵 Fast Delivery
          </span>

        </div>

      </div>

    </Link>
  );
};

export default RestaurantCard;