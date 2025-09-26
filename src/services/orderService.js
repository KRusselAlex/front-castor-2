import axios from "axios";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const fetchOrders = async (params = {}) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  
  // Construire les paramètres de requête
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page);
  if (params.limit) queryParams.append('limit', params.limit);
  if (params.status) queryParams.append('status', params.status);
  if (params.search) queryParams.append('search', params.search);
  
  const url = `${API_URL}/api/orders${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
  
  const response = await axios.get(url, {
    headers: {
      "API-Key": `${API_KEY}`,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response.data;
};

export const fetchOrdersByUser = async (userId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  const response = await axios.get(`${API_URL}/api/orders/user/${userId}`, {
    headers: {
      "API-Key": `${API_KEY}`,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  // console.log('[orderService] fetchOrders response:', response.data);

  return response.data;
};

export const fetchOrderById = async (id) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  const response = await axios.get(`${API_URL}/api/orders/${id}`, {
    headers: {
      "API-Key": `${API_KEY}`,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response.data;
};

export const createOrder = async (orderData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  const response = await axios.post(`${API_URL}/api/orders`, orderData, {
    headers: {
      "Content-Type": "application/json",
      "API-Key": `${API_KEY}`,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response.data;
};

export const updateOrder = async (id, orderData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  const response = await axios.patch(`${API_URL}/api/orders/${id}`, orderData, {
    headers: {
      "Content-Type": "application/json",
      "API-Key": `${API_KEY}`,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response.data;
};

export const deleteOrder = async (id) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  const response = await axios.delete(`${API_URL}/api/orders/${id}`, {
    headers: {
      "API-Key": `${API_KEY}`,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response.data;
};

// ✅ Changer le statut d'une commande
export const changeOrderStatus = async (orderId, userId, newStatus) => {
  try {
    const response = await axios.put(`${API_URL}/api/orders/${orderId}/status`, {
      userId,
      newStatus
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors du changement de statut:', error);
    throw error;
  }
}; 