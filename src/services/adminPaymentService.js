import axios from 'axios';
import config from '../API/URL';

const { API_URL, API_KEY } = config;

// Service pour la gestion des paiements côté admin
export const adminPaymentService = {
  // Récupérer tous les paiements avec pagination et filtres
  async getAllPayments(page = 1, limit = 10, status = null, search = null) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      
      if (status && status !== 'all') {
        params.append('status', status);
      }
      
      if (search && search.trim()) {
        params.append('search', search.trim());
      }
      
      const response = await axios.get(`${API_URL}/api/payments?${params.toString()}`, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des paiements:', error);
      throw error;
    }
  },

  // Récupérer les paiements d'un utilisateur spécifique
  async getPaymentsByUser(userId) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/payments/user/${userId}`, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des paiements utilisateur:', error);
      throw error;
    }
  },

  // Récupérer les paiements d'une commande spécifique
  async getPaymentsByOrder(orderId) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/payments/order/${orderId}`, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des paiements de la commande:', error);
      throw error;
    }
  },

  // Mettre à jour le statut d'un paiement
  async updatePaymentStatus(paymentId, newStatus) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.patch(`${API_URL}/api/payments/${paymentId}`, {
        status: newStatus
      }, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut du paiement:', error);
      throw error;
    }
  },

  // Archiver un paiement (solution temporaire côté frontend)
  async archivePayment(paymentId) {
    try {
      // Stocker l'ID du paiement archivé dans le localStorage
      const archivedPayments = JSON.parse(localStorage.getItem('archivedPayments') || '[]');
      if (!archivedPayments.includes(paymentId)) {
        archivedPayments.push(paymentId);
        localStorage.setItem('archivedPayments', JSON.stringify(archivedPayments));
      }
      
      // Retourner un objet de succès
      return { success: true, message: 'Paiement archivé avec succès' };
    } catch (error) {
      console.error('Erreur lors de l\'archivage du paiement:', error);
      throw error;
    }
  },

  // Restaurer un paiement archivé (solution temporaire côté frontend)
  async restorePayment(paymentId) {
    try {
      // Retirer l'ID du paiement des archives dans le localStorage
      const archivedPayments = JSON.parse(localStorage.getItem('archivedPayments') || '[]');
      const updatedArchivedPayments = archivedPayments.filter(id => id !== paymentId);
      localStorage.setItem('archivedPayments', JSON.stringify(updatedArchivedPayments));
      
      // Retourner un objet de succès
      return { success: true, message: 'Paiement restauré avec succès' };
    } catch (error) {
      console.error('Erreur lors de la restauration du paiement:', error);
      throw error;
    }
  },

  // Supprimer définitivement un paiement (seulement pour les admins super)
  async deletePayment(paymentId) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.delete(`${API_URL}/api/payments/${paymentId}`, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression du paiement:', error);
      throw error;
    }
  },

  // Obtenir les statistiques des paiements
  async getPaymentStats() {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/payments/stats`, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      throw error;
    }
  },

  // Vérifier le statut d'un paiement Neero
  async verifyNeeroStatus(providerReference) {
    const accessToken = localStorage.getItem("authToken");
    if (!accessToken) {
      throw new Error("Token d'authentification manquant");
    }

    try {
      const response = await axios.get(`${API_URL}/api/neero-payments/provider-reference/${providerReference}`, {
        headers: {
          "Content-Type": "application/json",
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la vérification du statut Neero:', error);
      throw error;
    }
  }
};

export default adminPaymentService;
