import axios from "axios";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const dashboardService = {
  // Récupérer les statistiques globales du dashboard
  async getDashboardStats(timeRange = 'month') {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/admin/dashboard/stats`, {
        params: { timeRange },
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques du dashboard:', error);
      throw error;
    }
  },

  // Récupérer les commandes récentes pour le dashboard
  async getRecentOrders(limit = 5) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/orders`, {
        params: { 
          page: 1, 
          limit,
          sort: 'createdAt',
          order: 'desc'
        },
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes récentes:', error);
      throw error;
    }
  },

  // Récupérer les statistiques des paiements
  async getPaymentStats(timeRange = 'month') {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/payments/performance-stats`, {
        params: { timeRange },
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques de paiement:', error);
      throw error;
    }
  },

  // Récupérer les statistiques des utilisateurs
  async getUserStats(timeRange = 'month') {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/admin/dashboard/user-stats`, {
        params: { timeRange },
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques utilisateurs:', error);
      throw error;
    }
  },

  // Récupérer les statistiques des produits
  async getProductStats(timeRange = 'month') {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/admin/dashboard/product-stats`, {
        params: { timeRange },
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques produits:', error);
      throw error;
    }
  },

  // Récupérer les graphiques de tendances
  async getTrendCharts(timeRange = 'month') {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/admin/dashboard/trends`, {
        params: { timeRange },
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des tendances:', error);
      throw error;
    }
  },

  // Récupérer les alertes et notifications importantes
  async getDashboardAlerts() {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/admin/dashboard/alerts`, {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des alertes:', error);
      throw error;
    }
  }
};
