import axios from "axios";
import config from "../API/URL";
import { toast } from "react-toastify";

const { API_URL, API_KEY } = config;

export const fetchUserOrders = async (userId, params = {}) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  const queryParams = new URLSearchParams();
  
  if (params.page) queryParams.append("page", params.page);
  if (params.limit) queryParams.append("limit", params.limit);

 
  if (params.first_name) queryParams.append("first_name", params.first_name);
  if (params.active !== undefined) queryParams.append("active", params.active);
  if (params.price) queryParams.append("price", params.price);
  if (params.status) queryParams.append("status", params.status);
  if (params.startDate) queryParams.append("startDate", params.startDate);
  if (params.endDate) queryParams.append("endDate", params.endDate);

  const response = await axios.get(
    `${API_URL}/users/${userId}/orders/?${queryParams.toString()}`,
    {
      headers: {
        "API-Key": API_KEY,
        "Authorization": `Bearer ${accessToken}`
      }
    }
  );
  return response.data;
};

export const fetchUserOrderById = async (userId, orderId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  const response = await axios.get(
    `${API_URL}/users/${userId}/orders/${orderId}`,
    {
      headers: {
        "API-Key": API_KEY,
        "Authorization": `Bearer ${accessToken}`
      }
    }
  );

  return response.data;
};

export const createUserOrder = async (userId, orderData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  const response = await axios.post(
    `${API_URL}/users/${userId}/orders`,
    orderData,
    {
      headers: {
        "Content-Type": "application/json",
        "API-Key": API_KEY,
        "Authorization": `Bearer ${accessToken}`
      }
    }
  );

  toast.success("Commande créée avec succès");
  return response.data;
};

export const updateUserOrder = async (userId, orderId, orderData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  const response = await axios.put(
    `${API_URL}/users/${userId}/orders/${orderId}`,
    orderData,
    {
      headers: {
        "Content-Type": "application/json",
        "API-Key": API_KEY,
        "Authorization": `Bearer ${accessToken}`
      }
    }
  );

  toast.success("Commande mise à jour avec succès");
  return response.data;
};

export const deleteUserOrder = async (userId, orderId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  await axios.delete(
    `${API_URL}/users/${userId}/orders/${orderId}`,
    {
      headers: {
        "API-Key": API_KEY,
        "Authorization": `Bearer ${accessToken}`
      }
    }
  );

  toast.success("Commande supprimée avec succès");
  return true;
}; 