import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './Cart.css';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const deliveryFee = cart.restaurant?.deliveryFee || 0;
  const tax = cartTotal * 0.08;
  const total = cartTotal + deliveryFee + tax;

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    navigate('/checkout');
  };

  if (cart.items.length === 0) {
    return (
      <div className="cart-page empty">
        <div className="container">
          <div className="empty-cart">
            <div className="empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Add some delicious food to get started!</p>
            <Link to="/restaurants" className="btn-primary">Browse Restaurants</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1>Your Cart</h1>
        
        <div className="cart-layout">
          {/* Cart Items */}
          <div className="cart-items">
            <div className="cart-restaurant">
              <h3>From: {cart.restaurant?.name}</h3>
              <button onClick={clearCart} className="clear-btn">Clear Cart</button>
            </div>
            
            {cart.items.map((item) => (
              <div key={item._id} className="cart-item">
                <div className="item-image">
                  <img 
                    src={item.foodItem?.image || 'https://via.placeholder.com/100?text=Food'} 
                    alt={item.foodItem?.name} 
                  />
                </div>
                
                <div className="item-details">
                  <h4>{item.foodItem?.name}</h4>
                  {item.specialInstructions && (
                    <p className="special-instructions">Note: {item.specialInstructions}</p>
                  )}
                  <p className="item-price">${item.foodItem?.price?.toFixed(2)} each</p>
                </div>
                
                <div className="item-actions">
                  <div className="quantity-control">
                    <button 
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item._id, item.quantity + 1)}>
                      +
                    </button>
                  </div>
                  <p className="item-total">${(item.foodItem?.price * item.quantity).toFixed(2)}</p>
                  <button 
                    className="remove-btn"
                    onClick={() => removeFromCart(item._id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            
            <button className="checkout-btn" onClick={handleCheckout}>
              {isAuthenticated ? 'Proceed to Checkout' : 'Login to Checkout'}
            </button>
            
            <Link to={`/restaurant/${cart.restaurant?._id}`} className="add-more">
              + Add more items
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;