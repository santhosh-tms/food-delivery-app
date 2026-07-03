import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';
import './OrderDetail.css';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState({ food: 5, delivery: 5, comment: '' });

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.order);
    } catch (error) {
      toast.error('Order not found');
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled successfully');
      fetchOrder();
    } catch (error) {
      toast.error('Failed to cancel order');
    }
  };

  const handleRate = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/orders/${id}/rate`, rating);
      toast.success('Rating submitted successfully');
      fetchOrder();
    } catch (error) {
      toast.error('Failed to submit rating');
    }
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

  const getStatusStep = (status) => {
    const steps = ['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered'];
    return steps.indexOf(status);
  };

  if (loading) return <LoadingSpinner />;
  if (!order) return null;

  const currentStep = getStatusStep(order.orderStatus);
  const canCancel = ['pending', 'confirmed'].includes(order.orderStatus);
  const canRate = order.orderStatus === 'delivered' && !order.rating;

  return (
    <div className="order-detail-page">
      <div className="container">
        <div className="order-detail-header">
          <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <span 
            className="status-badge"
            style={{ backgroundColor: getStatusColor(order.orderStatus) + '20', color: getStatusColor(order.orderStatus) }}
          >
            {order.orderStatus.replace(/_/g, ' ').toUpperCase()}
          </span>
        </div>

        {/* Order Timeline */}
        <div className="order-timeline">
          {['Order Placed', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'].map((step, idx) => (
            <div key={step} className={`timeline-step ${idx <= currentStep ? 'completed' : ''} ${idx === currentStep ? 'current' : ''}`}>
              <div className="step-dot"></div>
              <span className="step-label">{step}</span>
            </div>
          ))}
        </div>

        <div className="order-detail-layout">
          {/* Order Info */}
          <div className="order-info-section">
            <div className="info-card">
              <h3>Restaurant</h3>
              <p className="restaurant-name">{order.restaurant?.name}</p>
              <p className="restaurant-address">
                📍 {order.restaurant?.address?.street}, {order.restaurant?.address?.city}
              </p>
              <p className="restaurant-phone">📞 {order.restaurant?.phone}</p>
            </div>

            <div className="info-card">
              <h3>Delivery Address</h3>
              <p>{order.deliveryAddress?.street}</p>
              <p>{order.deliveryAddress?.city}, {order.deliveryAddress?.state} {order.deliveryAddress?.zipCode}</p>
              <p className="contact-phone">📞 {order.contactPhone}</p>
            </div>

            {order.notes && (
              <div className="info-card">
                <h3>Notes</h3>
                <p>{order.notes}</p>
              </div>
            )}

            {canCancel && (
              <button className="cancel-order-btn" onClick={handleCancel}>
                Cancel Order
              </button>
            )}
          </div>

          {/* Order Items & Summary */}
          <div className="order-summary-section">
            <div className="summary-card">
              <h3>Order Items</h3>
              {order.items.map((item, idx) => (
                <div key={idx} className="detail-item-row">
                  <div className="item-info">
                    <span className="item-qty">{item.quantity}x</span>
                    <span className="item-name">{item.name}</span>
                  </div>
                  <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              
              <div className="summary-divider"></div>
              
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${order.subtotal?.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery Fee</span>
                <span>${order.deliveryFee?.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Tax</span>
                <span>${order.tax?.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount</span>
                  <span>-${order.discount?.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row total">
                <span>Total</span>
                <span>${order.totalAmount?.toFixed(2)}</span>
              </div>
            </div>

            {/* Rating Section */}
            {canRate && (
              <div className="rating-card">
                <h3>Rate Your Order</h3>
                <form onSubmit={handleRate}>
                  <div className="rating-group">
                    <label>Food Quality</label>
                    <div className="star-rating">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          className={`star ${star <= rating.food ? 'active' : ''}`}
                          onClick={() => setRating({...rating, food: star})}
                        >
                          ⭐
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="rating-group">
                    <label>Delivery</label>
                    <div className="star-rating">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button
                          key={star}
                          type="button"
                          className={`star ${star <= rating.delivery ? 'active' : ''}`}
                          onClick={() => setRating({...rating, delivery: star})}
                        >
                          ⭐
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Comment (optional)</label>
                    <textarea
                      value={rating.comment}
                      onChange={(e) => setRating({...rating, comment: e.target.value})}
                      placeholder="How was your experience?"
                      rows="3"
                    />
                  </div>
                  <button type="submit" className="submit-rating-btn">Submit Rating</button>
                </form>
              </div>
            )}

            {order.rating && (
              <div className="rating-display">
                <h3>Your Rating</h3>
                <div className="rating-row">
                  <span>Food:</span>
                  <span>⭐ {order.rating.food}/5</span>
                </div>
                <div className="rating-row">
                  <span>Delivery:</span>
                  <span>⭐ {order.rating.delivery}/5</span>
                </div>
                {order.rating.comment && <p className="rating-comment">"{order.rating.comment}"</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;