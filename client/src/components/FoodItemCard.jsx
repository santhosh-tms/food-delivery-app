import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import './FoodItemCard.css';

const FoodItemCard = ({ foodItem, restaurantId }) => {
  const { addToCart, cart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [showDetails, setShowDetails] = useState(false);

  const {
    _id,
    name,
    description,
    price,
    originalPrice,
    image,
    dietary,
    calories,
    isPopular,
    rating
  } = foodItem;

  const handleAddToCart = async () => {
    // Check if cart has items from different restaurant
    if (cart.restaurant && cart.restaurant._id !== restaurantId && cart.items.length > 0) {
      const confirm = window.confirm(
        'Your cart contains items from another restaurant. Clear cart and add this item?'
      );
      if (!confirm) return;
    }
    
    await addToCart(_id, quantity);
    setQuantity(1);
  };

  const discount = originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  return (
    <div className="food-item-card">
      <div className="food-image">
        <img 
          src={image || 'https://via.placeholder.com/200x150?text=Food'} 
          alt={name} 
        />
        {isPopular && <span className="popular-badge">🔥 Popular</span>}
        {discount > 0 && <span className="discount-badge">-{discount}%</span>}
      </div>
      
      <div className="food-info">
        <div className="food-header">
          <h4>{name}</h4>
          <div className="dietary-tags">
            {dietary?.isVegetarian && <span className="veg-tag">🟢 Veg</span>}
            {dietary?.isVegan && <span className="vegan-tag">🌱 Vegan</span>}
            {dietary?.isSpicy && <span className="spicy-tag">🌶️ Spicy</span>}
          </div>
        </div>
        
        <p className="food-description">{description}</p>
        
        <div className="food-meta">
          <span className="rating">⭐ {rating?.toFixed(1) || '0.0'}</span>
          {calories && <span className="calories">🔥 {calories} cal</span>}
        </div>
        
        <div className="food-footer">
          <div className="price-section">
            <span className="price">${price.toFixed(2)}</span>
            {originalPrice && <span className="original-price">${originalPrice.toFixed(2)}</span>}
          </div>
          
          <div className="add-to-cart">
            <div className="quantity-selector">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)}>+</button>
            </div>
            <button className="add-btn" onClick={handleAddToCart}>
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodItemCard;