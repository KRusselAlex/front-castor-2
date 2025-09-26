import axios from './axiosInterceptor';
import config from '../API/URL';

const API_BASE_URL = config.API_URL;

export const newsletterService = {
  /**
   * S'inscrire à la newsletter
   */
  async subscribe(email, source = 'web', tags = []) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/newsletter/subscribe`, {
        email,
        source,
        tags,
      }, {
        headers: {
          "API-Key": config.API_KEY,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },



  /**
   * Se désinscrire de la newsletter
   */
  async unsubscribe(email, reason) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/newsletter/unsubscribe`, {
        email,
        reason,
      }, {
        headers: {
          "API-Key": config.API_KEY,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtenir tous les abonnés (admin seulement)
   */
  async getAllSubscribers(page = 1, limit = 20) {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/newsletter/subscribers`, {
        params: { page, limit },
        headers: {
          "API-Key": config.API_KEY,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtenir les statistiques de la newsletter (admin seulement)
   */
  async getNewsletterStats() {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/newsletter/stats`, {
        headers: {
          "API-Key": config.API_KEY,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Supprimer un abonné (admin seulement)
   */
  async deleteSubscriber(email) {
    try {
      const response = await axios.delete(`${API_BASE_URL}/api/newsletter/subscribers/${email}`, {
        headers: {
          "API-Key": config.API_KEY,
        },
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Envoyer une campagne newsletter (admin seulement)
   */
  async sendCampaign(campaignData) {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/newsletter/campaigns/send`, campaignData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtenir les statistiques détaillées pour les campagnes (admin seulement)
   */
  async getCampaignStats() {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/newsletter/campaigns/stats`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};
