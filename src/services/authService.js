import axios from "axios";
import { toast } from "react-toastify";
import config from "../API/URL";
const { API_URL, API_KEY } = config;

/**
 * Traduit les messages d'erreur du backend en français
 */
const translateErrorMessage = (errorCode, defaultMessage) => {
  const errorTranslations = {
    // Erreurs d'inscription
    'EMAIL_ALREADY_USE': 'Cette adresse email est déjà utilisée par un autre compte.',
    'PHONE_NUMBER_ALREADY_USE': 'Ce numéro de téléphone est déjà utilisé par un autre compte.',
    'PHONE_ALREADY_USE': 'Ce numéro de téléphone est déjà utilisé par un autre compte.',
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

  return errorTranslations[errorCode] || defaultMessage;
};

export const AuthUser = async (email, password) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/auth/login`,
      { email, password },
      {
        headers: {
          "API-Key": API_KEY,
        },
      }
    );

    const { data } = response;

    // Retourner les données sans gérer le localStorage
    toast.success("Connexion réussie 🎉");
    return { success: true, token: data.accessToken, user: data.user };
  } catch (error) {
    // Traduire le message d'erreur en français
    const errorData = error.response?.data;
    let message = "Erreur de connexion. Veuillez réessayer.";
    
    if (errorData) {
      // Essayer de traduire le code d'erreur
      if (errorData.message) {
        message = translateErrorMessage(errorData.message, errorData.message);
      } else if (errorData.error) {
        message = translateErrorMessage(errorData.error, errorData.error);
      }
    }
    
    return { success: false, message };
  }
};

export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_URL}/api/auth/register`, userData, {
      headers: {
        "API-Key": `${API_KEY}`,
        "Content-Type": "application/json",
      },
    });


    const { data } = response;
    
    // Vérifier si l'inscription a vraiment réussi
    if (data.statusCode === 'ACCOUNT_CREATED_VERIFICATION_PENDING') {
      // Ne pas afficher de toast ici, laisser le composant SignupForm le gérer
      return { 
        success: true, 
        message: data.message,
        requiresEmailVerification: true,
        user: data.user,
        tokens: data.tokens
      };
    } else {
      // Ne pas afficher de toast ici, laisser le composant SignupForm le gérer
      return { 
        success: true, 
        message: data.message || "Compte créé avec succès",
        user: data.user,
        tokens: data.tokens
      };
    }
  } catch (error) {
    // Traduire le message d'erreur en français
    const errorData = error.response?.data;
    let message = "Erreur lors de la création du compte. Veuillez réessayer.";
    
    if (errorData) {
      // Gérer spécifiquement l'erreur 409 Conflict
      if (error.response?.status === 409) {
        if (errorData.message === 'EMAIL_ALREADY_USE') {
          message = "Cette adresse email est déjà utilisée par un autre compte.";
        } else if (errorData.message === 'PHONE_NUMBER_ALREADY_USE') {
          message = "Ce numéro de téléphone est déjà utilisé par un autre compte.";
        } else {
          message = "Un compte avec ces informations existe déjà.";
        }
      } else {
        // Essayer de traduire le code d'erreur
        if (errorData.message) {
          message = translateErrorMessage(errorData.message, errorData.message);
        } else if (errorData.error) {
          message = translateErrorMessage(errorData.error, errorData.error);
        }
      }
    }
    
    return { 
      success: false, 
      message: message,
      error: errorData
    };
  }
};

export const logoutUser = async () => {
  const accessToken = localStorage.getItem('authToken');
  if (!accessToken) {
    // Pas de toast d'erreur ici - laisser le slice gérer les notifications
    return;
  }
  try {
    await axios.post(`${API_URL}/api/auth/logout`, {}, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    // Pas de toast de succès ici - laisser le slice gérer les notifications
    // Pas de suppression du localStorage ici - laisser le slice gérer le nettoyage
  } catch (error) {
    // Pas de toast d'erreur ici - laisser le slice gérer les notifications
    throw error;
  }
};

export const forgotPassword = async (email) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/auth/forgot-password`,
      { email },
      {
        headers: {
          "API-Key": API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const { data } = response;
    toast.success("Email de réinitialisation envoyé !");
    return { success: true, message: data.message };
  } catch (error) {
    // Traduire le message d'erreur en français
    const errorData = error.response?.data;
    let message = "Erreur lors de l'envoi de l'email de réinitialisation";
    
    if (errorData) {
      // Essayer de traduire le code d'erreur
      if (errorData.message) {
        message = translateErrorMessage(errorData.message, errorData.message);
      } else if (errorData.error) {
        message = translateErrorMessage(errorData.error, errorData.error);
      }
    }
    
    return { success: false, message };
  }
};

export const resetPassword = async (token, newPassword, confirmNewPassword) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/auth/reset-password`,
      { token, newPassword, confirmNewPassword },
      {
        headers: {
          "API-Key": API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const { data } = response;
    toast.success("Mot de passe réinitialisé avec succès !");
    return { success: true, message: data.message };
  } catch (error) {
    // Traduire le message d'erreur en français
    const errorData = error.response?.data;
    let message = "Erreur lors de la réinitialisation du mot de passe";
    
    if (errorData) {
      // Essayer de traduire le code d'erreur
      if (errorData.message) {
        message = translateErrorMessage(errorData.message, errorData.message);
      } else if (errorData.error) {
        message = translateErrorMessage(errorData.error, errorData.error);
      }
    }
    
    return { success: false, message };
  }
};

export const verifyEmail = async (email, otp) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/auth/verify-email`,
      { email, code: otp }, // Envoyer 'code' au lieu de 'otp'
      {
        headers: {
          "API-Key": API_KEY,
          "Content-Type": "application/json",
        },
      }
    );


    const { data } = response;
    
    if (data.statusCode === 'EMAIL_VERIFIED_SUCCESSFULLY') {
      return { 
        success: true, 
        message: data.message,
        user: data.user
      };
    } else {
      return { 
        success: true, 
        message: data.message || "Vérification réussie",
        user: data.user
      };
    }
  } catch (error) {
    // Traduire le message d'erreur en français
    const errorData = error.response?.data;
    let message = "Erreur lors de la vérification de l'email. Veuillez réessayer.";
    
    if (errorData) {
      // Essayer de traduire le code d'erreur
      if (errorData.message) {
        message = translateErrorMessage(errorData.message, errorData.message);
      } else if (errorData.error) {
        message = translateErrorMessage(errorData.error, errorData.error);
      }
    }
    
    return { 
      success: false, 
      message: message,
      error: errorData
    };
  }
};

export const resendVerificationCode = async (email) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/auth/resend-code`,
      { email },
      {
        headers: {
          "API-Key": API_KEY,
          "Content-Type": "application/json",
        },
      }
    );


    const { data } = response;
    
    if (data.statusCode === 'VERIFICATION_EMAIL_SENT') {
      toast.success("Code de vérification envoyé avec succès !");
      return { 
        success: true, 
        message: data.message
      };
    } else {
      toast.success("Code envoyé !");
      return { 
        success: true, 
        message: data.message || "Code de vérification envoyé",
      };
    }
  } catch (error) {
    // Traduire le message d'erreur en français
    const errorData = error.response?.data;
    let message = "Erreur lors de l'envoi du code de vérification. Veuillez réessayer.";
    
    if (errorData) {
      // Essayer de traduire le code d'erreur
      if (errorData.message) {
        message = translateErrorMessage(errorData.message, errorData.message);
      } else if (errorData.error) {
        message = translateErrorMessage(errorData.error, errorData.error);
      }
    }
    
    return { 
      success: false, 
      message: message,
      error: errorData
    };
  }
};