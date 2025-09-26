import axios from "axios";
import { toast } from "react-toastify";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const fetchClients = async (params = {}) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  const queryParams = {
    page: params.page || 1,
    limit: params.limit || 10,
    ...(params.first_name && { first_name: params.first_name }),
    ...(params.role && { role: params.role })
  };

  try {
    const response = await axios.get(`${API_URL}/api/clients`, {
      params: queryParams,
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchClientById = async (id) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.get(`${API_URL}/api/admin/user/${id}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const createClient = async (clientData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.post(`${API_URL}/api/admin/client/create`, clientData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Client créé avec succès");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateClient = async (id, clientData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.put(`${API_URL}/api/admin/user/${id}`, clientData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Client mis à jour avec succès");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteClient = async (id) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.delete(`${API_URL}/api/admin/user/${id}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Client supprimé avec succès");
    return response.data;
  } catch (error) {
    throw error;
  }
}; 