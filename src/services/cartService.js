import axios from "axios";
import { toast } from "react-toastify";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const fetchCart = async (userId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  
  try {
    const response = await axios.get(`${API_URL}/api/carts/${userId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    // toast.error(error.response?.data?.message || "Erreur lors de la récupération du panier");
    throw error;
  }
};

export const addToCart = async (data) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.post(`${API_URL}/api/carts/add`, data, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // toast.success("Produit ajouté au panier");
    return response.data;
  } catch (error) {
    // toast.error(error.response?.data?.message || "Erreur lors de l'ajout au panier");
    throw error;
  }
};

export const removeFromCart = async ({ userId, productId, variantId }) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.delete(`${API_URL}/api/carts/remove`, {
      data: { userId, productId, variantId },
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // toast.success("Produit retiré du panier");
    return response.data;
  } catch (error) {
    // toast.error(error.response?.data?.message || "Erreur lors du retrait du panier");
    throw error;
  }
};

export const clearCart = async (userId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    const response = await axios.delete(`${API_URL}/api/carts/clear/${userId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // toast.success("Panier vidé");
    return response.data;
  } catch (error) {
    // toast.error(error.response?.data?.message || "Erreur lors du vidage du panier");
    throw error;
  }
};

export const updateCartItemQuantity = async ({ userId, productId, quantity, variantId }) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  // Validation des données avant envoi
  if (!userId || !productId || quantity === undefined || quantity === null) {
    throw new Error("userId, productId et quantity sont requis");
  }

  if (typeof quantity !== 'number' || quantity < 1) {
    throw new Error("La quantité doit être un nombre positif");
  }

  // Nettoyer les données
  const cleanData = {
    userId: userId.toString().trim(),
    productId: productId.toString().trim(),
    quantity: parseInt(quantity),
    variantId: variantId ? variantId.toString().trim() : undefined
  };

  try {
    const response = await axios.put(`${API_URL}/api/carts/update-quantity`, cleanData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    return response.data;
  } catch (error) {
    // Gestion spécifique des erreurs de validation
    if (error.response?.status === 400) {
      const errorMessage = error.response?.data?.message || "Données invalides";
      throw new Error(`Erreur de validation: ${errorMessage}`);
    }
    
    throw new Error(error.response?.data?.message || "Erreur lors de la mise à jour de la quantité");
  }
}; 