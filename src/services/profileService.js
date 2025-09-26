// Service pour récupérer le profil utilisateur
import axios from 'axios';
import { toast } from 'react-toastify';
import config from '../API/URL';
const { API_URL, API_KEY } = config;

export const fetchUserProfile = async () => {
  const accessToken = localStorage.getItem('authToken');
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    // console.log('[profileService] fetchUserProfile - token:', accessToken);
    const response = await axios.get(`${API_URL}/api/users/me`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // console.log('[profileService] fetchUserProfile - response:', response.data);
    return response.data;
  } catch (error) {
    // console.error('[profileService] fetchUserProfile - error:', error.response || error);
    toast.error(error.response?.data?.message || "Erreur lors de la récupération du profil utilisateur");
    throw error;
  }
};

export const updateUserProfile = async (profileData) => {
  const accessToken = localStorage.getItem('authToken');
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }
  try {
    // console.log('[profileService] updateUserProfile - data sent:', profileData);
    const response = await axios.put(`${API_URL}/api/auth/update-profile`, profileData, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // console.log('[profileService] updateUserProfile - response:', response.data);
    // toast.success('Profil mis à jour avec succès !');
    return response.data;
  } catch (error) {
    // console.error('[profileService] updateUserProfile - error:', error.response || error);
    // toast.error(error.response?.data?.message || "Erreur lors de la mise à jour du profil utilisateur");
    throw error;
  }
};

  export const updateUserPassword = async (passwordData) => {
    const accessToken = localStorage.getItem('authToken');
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }
    try {
      const response = await axios.put(`${API_URL}/api/auth/update-password`, passwordData, {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      // toast.success('Mot de passe mis à jour avec succès !');
      return response.data;
    } catch (error) {
      // toast.error(error.response?.data?.message || "Erreur lors de la mise à jour du mot de passe");
      throw error;
    }
  };

