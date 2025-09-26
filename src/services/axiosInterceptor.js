import axios from 'axios';
import store from '../store/store';
import { logoutAsync } from '../store/authSlice';
import { handleDatabaseError, getRequestContext, showErrorToast } from '../utils/errorHandler';

// Fonction pour décoder le token JWT et vérifier l'expiration
const isTokenExpired = (token) => {
  if (!token) return true;
  
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    const decodedToken = JSON.parse(jsonPayload);
    const currentTime = Math.floor(Date.now() / 1000);
    
    return currentTime >= decodedToken.exp;
  } catch (error) {
    console.error('Erreur lors du décodage du token:', error);
    return true;
  }
};

// Intercepteur pour les requêtes sortantes
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    
    // Si on a un token et qu'il est expiré, le supprimer et déconnecter
    if (token && isTokenExpired(token)) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      
      // Déclencher la déconnexion automatique
      store.dispatch(logoutAsync({ navigate: null }));
      
      // Annuler la requête
      return Promise.reject(new Error('Token expiré'));
    }
    
    // Ajouter le token à l'en-tête si il existe et n'est pas expiré
    if (token && !isTokenExpired(token)) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour les réponses entrantes
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Si on reçoit une erreur 401 (non autorisé), déconnecter l'utilisateur
    if (error.response?.status === 401) {
      const token = localStorage.getItem('authToken');
      
      if (token) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        
        // Déclencher la déconnexion automatique
        store.dispatch(logoutAsync({ navigate: null }));
      }
    }
    
    // Intercepter et filtrer les erreurs, puis les renvoyer normalement
    handleAxiosError(error);
    
    return Promise.reject(error);
  }
);

/**
 * Gère automatiquement les erreurs Axios avec filtrage et affichage
 * @param {Error} error - L'erreur Axios
 */
const handleAxiosError = (error) => {
  // Ne pas gérer les erreurs de déconnexion automatique
  if (error.message === 'Token expiré') {
    return;
  }

  // Ne pas gérer les erreurs 401 (déjà gérées par la déconnexion)
  if (error.response?.status === 401) {
    return;
  }

  // Ne pas gérer les erreurs de newsletter (gérées par le composant)
  const requestUrl = error.config?.url || '';
  if (requestUrl.includes('/newsletter/')) {
    return;
  }

  // Déterminer le contexte de la requête
  const context = getRequestContext(requestUrl);

  // Déterminer le message de fallback basé sur la méthode HTTP
  const method = error.config?.method?.toUpperCase() || 'GET';
  const fallbackMessage = getFallbackMessage(method, context);

  // Afficher l'erreur filtrée
  showErrorToast(error, context, fallbackMessage);
};

/**
 * Obtient un message de fallback basé sur la méthode HTTP et le contexte
 * @param {string} method - La méthode HTTP (GET, POST, PUT, DELETE)
 * @param {string} context - Le contexte de la requête
 * @returns {string} - Le message de fallback
 */
const getFallbackMessage = (method, context) => {
  const methodMessages = {
    GET: 'Erreur lors du chargement des données.',
    POST: 'Erreur lors de la création.',
    PUT: 'Erreur lors de la mise à jour.',
    PATCH: 'Erreur lors de la modification.',
    DELETE: 'Erreur lors de la suppression.'
  };

  const contextMessages = {
    auth: 'Erreur d\'authentification.',
    product: 'Erreur liée aux produits.',
    order: 'Erreur liée aux commandes.',
    category: 'Erreur liée aux catégories.',
    user: 'Erreur liée aux utilisateurs.',
    cart: 'Erreur liée au panier.',
    coupon: 'Erreur liée aux coupons.',
    settings: 'Erreur liée aux paramètres.',
    general: 'Une erreur inattendue s\'est produite.'
  };

  const methodMessage = methodMessages[method] || 'Erreur lors de l\'opération.';
  const contextMessage = contextMessages[context] || contextMessages.general;

  return `${methodMessage} ${contextMessage}`;
};

export default axios;
