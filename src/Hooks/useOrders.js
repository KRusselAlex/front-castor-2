 import { useState, useEffect } from 'react';
import {   createOrder , getUserOrders  } from '../API/ordersApi';
 import useAuth from './useAuthToken';

const useOrder = () => {
   const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [order, setOrder] = useState(null);
  // const userId = useSelector((state) => state.auth.user?._id);
  const {   userId } = useAuth();

  const placeOrder = async (orderData) => {
    if (!userId) {
      setError("Utilisateur non authentifié.");
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await createOrder(userId, orderData);
      setOrder(result.order);
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { order, loading, error, placeOrder };
};
export { useOrder };



const useUserOrders = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [orders, setOrders] = useState([]);
  const { userId } = useAuth();   

  const fetchOrders = async () => {
    if (!userId) {
      setError("Utilisateur non authentifié.");
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await getUserOrders(userId);
      setOrders(result);  

      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { orders, loading, error, fetchOrders };
};

export { useUserOrders };