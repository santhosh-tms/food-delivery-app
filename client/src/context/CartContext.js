import React, { createContext, useState, useContext, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], restaurant: null });
  const [cartCount, setCartCount] = useState(0);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data.cart);
      updateCartCount(res.data.cart.items);
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const updateCartCount = (items) => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(count);
  };

  const addToCart = async (foodItemId, quantity = 1, specialInstructions = '') => {
    try {
      const res = await api.post('/cart', { foodItemId, quantity, specialInstructions });
      setCart(res.data.cart);
      updateCartCount(res.data.cart.items);
      toast.success('Added to cart!');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
      return { success: false, error: error.response?.data?.message };
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    try {
      const res = await api.put(`/cart/${itemId}`, { quantity });
      setCart(res.data.cart);
      updateCartCount(res.data.cart.items);
      return { success: true };
    } catch (error) {
      toast.error('Failed to update cart');
      return { success: false };
    }
  };

  const removeFromCart = async (itemId) => {
    try {
      const res = await api.delete(`/cart/${itemId}`);
      setCart(res.data.cart);
      updateCartCount(res.data.cart.items || []);
      toast.info('Item removed from cart');
      return { success: true };
    } catch (error) {
      toast.error('Failed to remove item');
      return { success: false };
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart');
      setCart({ items: [], restaurant: null });
      setCartCount(0);
      return { success: true };
    } catch (error) {
      toast.error('Failed to clear cart');
      return { success: false };
    }
  };

  const cartTotal = cart.items.reduce((sum, item) => {
    return sum + (item.foodItem?.price || 0) * item.quantity;
  }, 0);

  return (
    <CartContext.Provider value={{
      cart,
      cartCount,
      cartTotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      fetchCart
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);