import axios from "axios";
import { toast } from "react-toastify";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

export const appSettingsService = {
  // Récupérer les paramètres de l'application (public - pas d'authentification requise)
  async getAppSettings() {
    try {
      const response = await axios.get(`${API_URL}/api/settings/app`, {
        headers: {
          "API-Key": API_KEY,
        },
      });
      
      return response.data.settings;
    } catch (error) {
      console.error('Erreur lors de la récupération des paramètres:', error);
      
      // Gestion des erreurs avec toast
      if (error.response?.status === 404) {
        toast.error("Service des paramètres non trouvé.");
      } else if (error.response?.status === 500) {
        toast.error("Erreur serveur. Veuillez réessayer plus tard.");
      } else {
        toast.error("Erreur lors de la récupération des paramètres.");
      }
      
      throw error;
    }
  },

  // Mettre à jour les paramètres de l'application (nécessite une authentification)
  async updateAppSettings(settings) {
    try {
      const accessToken = localStorage.getItem("authToken");
      if (!accessToken) {
        toast.error("Token d'authentification manquant");
        throw new Error("Token d'authentification manquant");
      }

      // Transformer les données en format plat pour le backend
      const flatData = {
        companyName: settings.company.name,
        companyDescription: settings.company.description,
        contactAddress: settings.contact.address,
        contactPostalCode: settings.contact.postalCode,
        contactPhone: settings.contact.phone,
        contactEmail: settings.contact.email,
        socialFacebook: settings.social.facebook,
        socialInstagram: settings.social.instagram,
        socialTwitter: settings.social.twitter,
        socialTiktok: settings.social.tiktok,
        socialLinkedin: settings.social.linkedin,
        socialYoutube: settings.social.youtube
      };

      const response = await axios.put(
        `${API_URL}/api/settings/app`,
        flatData,
        {
          headers: {
            "API-Key": API_KEY,
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      toast.success("Paramètres sauvegardés avec succès !");
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour des paramètres:', error);
      
      // Gestion des erreurs avec toast
      if (error.response?.status === 401) {
        toast.error("Session expirée. Veuillez vous reconnecter.");
      } else if (error.response?.status === 403) {
        toast.error("Accès interdit. Droits insuffisants.");
      } else if (error.response?.status === 400) {
        toast.error("Données invalides. Vérifiez les informations saisies.");
      } else if (error.response?.status === 500) {
        toast.error("Erreur serveur. Veuillez réessayer plus tard.");
      } else {
        toast.error("Erreur lors de la sauvegarde des paramètres.");
      }
      
      throw error;
    }
  }
};
