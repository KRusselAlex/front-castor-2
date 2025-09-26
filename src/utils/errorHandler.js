import { toast } from 'react-toastify';

/**
 * Filtre et traduit les erreurs communes de base de données
 * @param {Error} error - L'erreur à traiter
 * @param {string} context - Le contexte de l'erreur (ex: 'auth', 'product', 'order')
 * @param {string} fallbackMessage - Message de fallback si aucune traduction n'est trouvée
 * @returns {string} - Message d'erreur traduit et filtré
 */
export const handleDatabaseError = (error, context = 'general', fallbackMessage = 'Une erreur inattendue s\'est produite') => {
  const errorData = error.response?.data;
  const statusCode = error.response?.status;
  
  // Messages d'erreur de base de données et réseau communs à filtrer
  const databaseErrorPatterns = [
    /duplicate key error/i,
    /unique constraint/i,
    /duplicate entry/i,
    /violates unique constraint/i,
    /duplicate field value/i,
    /index.*duplicate/i,
    /mongodb.*duplicate/i,
    /mongoose.*duplicate/i,
    /e11000/i, // Code d'erreur MongoDB pour les doublons
    /validation failed/i,
    /cast to.*failed/i,
    /invalid.*format/i,
    /required field.*missing/i,
    /connection.*refused/i,
    /timeout/i,
    /network.*error/i,
    /database.*unavailable/i,
    /connection.*pool/i,
    /transaction.*failed/i,
    /deadlock/i,
    /lock.*timeout/i,
    // Erreurs de connexion réseau à filtrer
    /read ECONNRESET/i,
    /ECONNRESET/i,
    /ECONNREFUSED/i,
    /ENOTFOUND/i,
    /ETIMEDOUT/i,
    /socket hang up/i,
    /connection reset/i,
    /network error/i,
    /fetch failed/i,
    /axios error/i,
    /request timeout/i,
    /connection timeout/i,
    /server.*unavailable/i,
    /service.*unavailable/i
  ];

  // Vérifier si c'est une erreur de connexion réseau à filtrer
  const isNetworkError = databaseErrorPatterns.some(pattern => 
    pattern.test(error.message) || 
    pattern.test(errorData?.message) ||
    pattern.test(errorData?.error)
  );

  // Si c'est une erreur de connexion réseau, retourner un message spécifique
  if (isNetworkError) {
    return getContextualErrorMessage(context, 'network');
  }

  // Traduire les erreurs spécifiques du backend
  if (errorData?.message) {
    return translateBackendError(errorData.message, context);
  }

  if (errorData?.error) {
    return translateBackendError(errorData.error, context);
  }

  // Messages d'erreur par statut HTTP
  if (statusCode) {
    return getHttpStatusMessage(statusCode, context);
  }

  return fallbackMessage;
};

/**
 * Obtient un message d'erreur contextuel pour les erreurs de base de données
 */
const getContextualErrorMessage = (context, statusCode) => {
  const contextMessages = {
    auth: {
      409: 'Cette information est déjà utilisée par un autre compte.',
      400: 'Les informations fournies ne sont pas valides.',
      500: 'Erreur temporaire. Veuillez réessayer dans quelques instants.',
      network: 'Problème de connexion. Veuillez vérifier votre connexion internet et réessayer.'
    },
    product: {
      409: 'Un produit avec ces informations existe déjà.',
      400: 'Les informations du produit ne sont pas valides.',
      500: 'Erreur temporaire lors de la sauvegarde du produit.',
      network: 'Problème de connexion. Veuillez vérifier votre connexion internet et réessayer.'
    },
    order: {
      409: 'Une commande similaire existe déjà.',
      400: 'Les informations de la commande ne sont pas valides.',
      500: 'Erreur temporaire lors de la création de la commande.',
      network: 'Problème de connexion. Veuillez vérifier votre connexion internet et réessayer.'
    },
    category: {
      409: 'Une catégorie avec ce nom existe déjà.',
      400: 'Les informations de la catégorie ne sont pas valides.',
      500: 'Erreur temporaire lors de la sauvegarde de la catégorie.',
      network: 'Problème de connexion. Veuillez vérifier votre connexion internet et réessayer.'
    },
    general: {
      409: 'Cette ressource existe déjà.',
      400: 'Les informations fournies ne sont pas valides.',
      500: 'Erreur temporaire. Veuillez réessayer dans quelques instants.',
      network: 'Problème de connexion. Veuillez vérifier votre connexion internet et réessayer.'
    }
  };

  const contextConfig = contextMessages[context] || contextMessages.general;
  return contextConfig[statusCode] || contextConfig[500];
};

/**
 * Traduit les erreurs spécifiques du backend
 */
const translateBackendError = (errorCode, context) => {
  const errorTranslations = {
    // Erreurs d'authentification
    'EMAIL_ALREADY_USE': 'Cette adresse email est déjà utilisée par un autre compte.',
    'PHONE_NUMBER_ALREADY_USE': 'Ce numéro de téléphone est déjà utilisé par un autre compte.',
    'USERNAME_ALREADY_USE': 'Ce nom d\'utilisateur est déjà pris.',
    'INVALID_EMAIL_FORMAT': 'Format d\'email invalide.',
    'INVALID_PHONE_FORMAT': 'Format de numéro de téléphone invalide.',
    'PASSWORD_TOO_SHORT': 'Le mot de passe doit contenir au moins 6 caractères.',
    'PASSWORD_MISMATCH': 'Les mots de passe ne correspondent pas.',
    
    // Erreurs de vérification
    'VERIFICATION_CODE_NOT_FOUND': 'Code de vérification non trouvé.',
    'VERIFICATION_CODE_EXPIRED': 'Le code de vérification a expiré.',
    'VERIFICATION_CODE_INVALID': 'Code de vérification invalide.',
    'EMAIL_NOT_FOUND': 'Aucun compte trouvé avec cette adresse email.',
    
    // Erreurs de connexion
    'INVALID_CREDENTIALS': 'Email ou mot de passe incorrect.',
    'INVALID_CREDENTIAL': 'Email ou mot de passe incorrect.',
    'ACCOUNT_NOT_VERIFIED': 'Votre compte n\'est pas encore vérifié. Veuillez vérifier votre email.',
    'ACCOUNT_INACTIVE': 'Votre compte n\'est pas encore activé. Veuillez vérifier votre email ou contacter le support.',
    'ACCOUNT_SUSPENDED': 'Votre compte a été suspendu. Veuillez contacter l\'administrateur.',
    'ACCOUNT_LOCKED': 'Votre compte a été verrouillé. Contactez le support.',
    
    // Erreurs générales
    'USER_NOT_FOUND': 'Utilisateur non trouvé.',
    'UNAUTHORIZED': 'Accès non autorisé.',
    'FORBIDDEN': 'Accès interdit.',
    'NOT_FOUND': 'Ressource non trouvée.',
    'INTERNAL_SERVER_ERROR': 'Erreur interne du serveur.',
    'SERVICE_UNAVAILABLE': 'Service temporairement indisponible.',
    'BAD_REQUEST': 'Requête invalide.',
    'CONFLICT': 'Conflit avec une ressource existante.',
    
    // Erreurs d'email
    'EMAIL_SEND_FAILED': 'Impossible d\'envoyer l\'email de vérification.',
    'EMAIL_CONFIG_ERROR': 'Erreur de configuration email.',
    
    // Erreurs de base de données
    'DATABASE_CONNECTION_ERROR': 'Erreur de connexion à la base de données.',
    'DUPLICATE_KEY_ERROR': 'Une ressource avec ces informations existe déjà.',
  };

  return errorTranslations[errorCode] || getContextualErrorMessage(context, null);
};

/**
 * Obtient un message d'erreur basé sur le statut HTTP
 */
const getHttpStatusMessage = (statusCode, context) => {
  const statusMessages = {
    400: 'Les informations fournies ne sont pas valides.',
    401: 'Session expirée. Veuillez vous reconnecter.',
    403: 'Accès interdit. Droits insuffisants.',
    404: 'Ressource non trouvée.',
    409: 'Conflit avec une ressource existante.',
    422: 'Les données fournies ne sont pas valides.',
    429: 'Trop de requêtes. Veuillez patienter.',
    500: 'Erreur serveur. Veuillez réessayer plus tard.',
    502: 'Service temporairement indisponible.',
    503: 'Service temporairement indisponible.',
    504: 'Délai d\'attente dépassé. Veuillez réessayer.'
  };

  return statusMessages[statusCode] || 'Une erreur inattendue s\'est produite.';
};

/**
 * Détermine le contexte d'une requête basé sur l'URL
 * @param {string} url - L'URL de la requête
 * @returns {string} - Le contexte de la requête
 */
export const getRequestContext = (url) => {
  if (!url) return 'general';
  
  if (url.includes('/auth/')) return 'auth';
  if (url.includes('/products')) return 'product';
  if (url.includes('/orders')) return 'order';
  if (url.includes('/categories')) return 'category';
  if (url.includes('/users')) return 'user';
  if (url.includes('/cart')) return 'cart';
  if (url.includes('/coupons')) return 'coupon';
  if (url.includes('/settings')) return 'settings';
  
  return 'general';
};

/**
 * Affiche une erreur avec toast en utilisant le système de filtrage
 * @param {Error} error - L'erreur à afficher
 * @param {string} context - Le contexte de l'erreur
 * @param {string} fallbackMessage - Message de fallback
 */
export const showErrorToast = (error, context = 'general', fallbackMessage = 'Une erreur inattendue s\'est produite') => {
  const message = handleDatabaseError(error, context, fallbackMessage);
  toast.error(message);
  return message;
};
