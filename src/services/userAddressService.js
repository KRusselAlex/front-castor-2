import axios from "axios";
import config from "../API/URL";
import { toast } from 'react-toastify';

const { API_URL, API_KEY } = config;

// Récupérer le token d'authentification
const getAuthToken = () => {
  return localStorage.getItem("authToken");
};

// Récupérer toutes les adresses d'un utilisateur
export const getUserAddresses = async (userId) => {
  const accessToken = getAuthToken();
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/${userId}/addresses`, {
      headers: {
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

// Ajouter une nouvelle adresse
export const addUserAddress = async (userId, addressData) => {
  const accessToken = getAuthToken();
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.post(`${API_URL}/api/${userId}/addresses`, addressData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Adresse ajoutée avec succès !");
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

// Mettre à jour une adresse
export const updateUserAddress = async (userId, addressId, addressData) => {
  const accessToken = getAuthToken();
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.put(`${API_URL}/api/${userId}/addresses/${addressId}`, addressData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Adresse mise à jour avec succès !");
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

// Supprimer une adresse
export const deleteUserAddress = async (userId, addressId) => {
  const accessToken = getAuthToken();
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    await axios.delete(`${API_URL}/api/${userId}/addresses/${addressId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Adresse supprimée avec succès !");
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

// Définir une adresse comme défaut
export const setDefaultAddress = async (userId, addressId) => {
  const accessToken = getAuthToken();
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.patch(`${API_URL}/api/${userId}/addresses/${addressId}/set-default`, {}, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    toast.success("Adresse définie comme défaut !");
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

// Récupérer les adresses depuis le service de commandes (alternative)
export const getUserShippingAddresses = async (userId) => {
  const accessToken = getAuthToken();
  if (!accessToken) {
    toast.error("Token d'authentification manquant");
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/orders/user/${userId}/shipping-addresses`, {
      headers: {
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
