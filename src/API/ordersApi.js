import axios from "axios";
import config from "./URL";
import { toast } from 'react-toastify';
import useAuthToken from "../Hooks/useAuthToken";
// import {AuthUser} from '../services/authService'
// import { AuthUser } from '../services/authService';
const { API_URL, API_KEY, API_AUTH } = config;

 
 
export const createOrder = async (userId, orderData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
   
    const response = await axios.post(`${API_URL}/api/users/${userId}/orders`, orderData, {
      headers: {
       "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Commande Passé avec succès !");
    return response.data;
  } catch (error) {
    if (error.response) {
  
      toast.error(`Erreur: ${error.response.data.message}`);
    } else if (error.request) {
      toast.error("Erreur de requête");
    } else {
      toast.error("Une erreur s'est produite");
    }
    throw error;  
  }
};

export const getUserOrders = async (userId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/users/${userId}/orders`, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      toast.error(`Erreur: ${error.response.data.message}`);
    } else if (error.request) {
      toast.error("Erreur de requête");
    } else {
      toast.error("Une erreur s'est produite");
    }
    throw error;
  }
};
