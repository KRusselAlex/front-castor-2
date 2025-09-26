import axios from "axios";
import config from "../API/URL";
import { extractPaymentStatus, classifyPaymentStatus } from "../utils/paymentStatusHelper";
const { API_URL, API_KEY } = config;

// Configuration Neero (Développement)
const NEERO_CONFIG = {
  publicKey: process.env.REACT_APP_NEERO_PUBLIC_KEY || 'pk_test_neero',
  baseUrl: 'https://api.dev.neero.io',
  paymentUrl: 'https://pay.dev.neero.io',
};

// Fonction pour mettre à jour le statut de la commande après un paiement réussi
export const updateOrderStatusAfterPayment = async (orderId, newStatus = 'Payée') => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    // Logs réduits en production pour améliorer les performances
    if (process.env.NODE_ENV === 'development') {
      console.log('🔄 Mise à jour du statut de la commande:', orderId, 'vers:', newStatus);
    }
    
    // Récupérer l'userId de différentes sources
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userId = user._id || localStorage.getItem('userId');
    
    if (process.env.NODE_ENV === 'development') {
      console.log('🔍 Données de débogage:', {
        orderId,
        newStatus,
        userId,
        user: user,
        hasUser: !!user._id,
        hasUserId: !!localStorage.getItem('userId')
      });
    }
    
    if (!userId) {
      throw new Error('UserId non trouvé dans le localStorage');
    }
    
    // Utiliser l'endpoint spécifique pour changer le statut
    const requestData = {
      userId: userId,
      newStatus: newStatus
    };
    
    if (process.env.NODE_ENV === 'development') {
      console.log('📤 Données envoyées à l\'API:', requestData);
      console.log('🌐 URL de l\'API:', `${API_URL}/api/orders/${orderId}/status`);
    }
    
    const response = await axios.put(`${API_URL}/api/orders/${orderId}/status`, requestData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Statut de la commande mis à jour avec succès:', response.data);
    }
    return response.data;
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour du statut de la commande:', error);
    if (process.env.NODE_ENV === 'development') {
      console.error('📊 Détails de l\'erreur:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        statusText: error.response?.statusText
      });
    }
    throw error;
  }
};

// Configuration Neero (à mettre dans vos variables d'environnement)
const NEERO_PUBLIC_KEY = process.env.REACT_APP_NEERO_PUBLIC_KEY || 'your-neero-public-key';

export const createPayment = async (paymentData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    // Utiliser l'API Neero au lieu de l'ancienne API
    const response = await axios.post(`${API_URL}/api/neero-payments`, paymentData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la création du paiement Neero:', error);
    throw error;
  }
};

// Nouvelle fonction pour traiter le paiement en arrière-plan
export const processPaymentInBackground = async (paymentData, onSuccess, onError, onClose) => {
  try {
    console.log('Traitement du paiement en arrière-plan:', paymentData);
    
    // Créer le paiement via notre API backend
    const paymentResponse = await createPayment(paymentData);
    
    if (!paymentResponse || !paymentResponse.providerReference) {
      throw new Error('Référence de paiement manquante');
    }

    console.log('✅ Paiement créé avec succès, référence:', paymentResponse.providerReference);
    console.log('🔄 Début de la vérification automatique du statut...');

    // Vérifier périodiquement le statut du paiement avec une fréquence optimisée
    let checkCount = 0;
    const maxChecks = 20; // Maximum 20 vérifications (10 minutes)
    const startTime = Date.now();
    const maxPendingTime = 5 * 60 * 1000; // 5 minutes maximum pour un statut pending
    
    const checkPaymentStatus = setInterval(async () => {
      checkCount++;
      const elapsedTime = Date.now() - startTime;
      
      // Vérifier si on dépasse la limite de temps pour les statuts pending
      if (elapsedTime > maxPendingTime) {
        clearInterval(checkPaymentStatus);
        console.log('⏰ Limite de temps dépassée pour le statut pending, arrêt automatique');
        onError({ 
          message: 'Le paiement est resté en attente trop longtemps. Veuillez réessayer.',
          status: 'timeout',
          type: 'warning'
        });
        return;
      }
      
      if (checkCount > maxChecks) {
        clearInterval(checkPaymentStatus);
        console.log('⏰ Limite de vérifications atteinte, arrêt automatique');
        onError({ 
          message: 'Délai d\'attente dépassé pour la vérification du paiement',
          status: 'timeout',
          type: 'warning'
        });
        return;
      }
      
      try {
        // Essayer d'abord l'endpoint de vérification
        let response;
        try {
          response = await axios.post(`${API_URL}/api/payments/verify/${paymentResponse.providerReference}`, {}, {
            headers: {
              'API-Key': `${API_KEY}`,
              'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            },
          });
          
          if (process.env.NODE_ENV === 'development') {
            console.log(`🔄 Vérification ${checkCount}/${maxChecks} - Temps écoulé: ${Math.round(elapsedTime/1000)}s`);
            console.log('Statut du paiement vérifié via verify:', response.data);
          }
          
        } catch (verifyError) {
          // Si l'endpoint de vérification échoue, essayer la récupération par référence Neero
          if (process.env.NODE_ENV === 'development') {
            console.log(`🔄 Vérification ${checkCount}/${maxChecks} - Échec verify, tentative récupération...`);
          }
          try {
            const paymentResponse = await axios.get(`${API_URL}/api/payments/provider-reference/${paymentResponse.providerReference}`, {
              headers: {
                'API-Key': `${API_KEY}`,
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
              },
            });
            response = paymentResponse;
            if (process.env.NODE_ENV === 'development') {
              console.log('Paiement récupéré par référence Neero:', response.data);
            }
          } catch (providerRefError) {
            // Dernier recours : essayer la récupération générale
            if (process.env.NODE_ENV === 'development') {
              console.log('Échec de la récupération par référence Neero, tentative générale...');
            }
            const payments = await axios.get(`${API_URL}/api/payments`, {
              headers: {
                'API-Key': `${API_KEY}`,
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
              },
            });
            
            // Trouver le paiement par référence
            const payment = payments.data.find(p => p.providerReference === paymentResponse.providerReference);
            if (payment) {
              response = { data: payment };
              if (process.env.NODE_ENV === 'development') {
                console.log('Paiement trouvé via recherche générale:', response.data);
              }
            } else {
              throw new Error('Paiement non trouvé');
            }
          }
        }
        
        // Traiter le statut du paiement avec l'utilitaire
        const statusInfo = extractPaymentStatus(response.data);
        const paymentStatus = statusInfo.status;
        const statusClassification = classifyPaymentStatus(paymentStatus);

        // Si aucun statut n'est trouvé, traiter comme une erreur
        if (!paymentStatus) {
          if (process.env.NODE_ENV === 'development') {
            console.log('❌ Aucun statut trouvé dans la réponse:', response.data);
            console.log('🔍 Analyse de la structure:', statusInfo);
          }
          clearInterval(checkPaymentStatus);
          onError({
            ...response.data,
            message: 'Aucun statut de paiement trouvé dans la réponse'
          });
          return;
        }

        if (process.env.NODE_ENV === 'development') {
          console.log('🔍 Traitement du statut du paiement:', paymentStatus);
          console.log('🔍 Classification du statut:', statusClassification);
          console.log('📊 Données complètes du paiement:', response.data);
          console.log('🔍 Analyse détaillée:', statusInfo);
        }

        // Gérer les différents statuts de paiement
        switch (paymentStatus.toLowerCase()) {
          case 'success':
          case 'completed':
            if (process.env.NODE_ENV === 'development') {
              console.log('✅ Paiement réussi !');
            }
            clearInterval(checkPaymentStatus);
            
            // Mettre à jour le statut de la commande après un paiement réussi
            try {
              if (paymentData.orderId) {
                await updateOrderStatusAfterPayment(paymentData.orderId, 'Payée');
                if (process.env.NODE_ENV === 'development') {
                  console.log('✅ Statut de la commande mis à jour avec succès');
                }
              }
            } catch (updateError) {
              console.warn('⚠️ Erreur lors de la mise à jour du statut de la commande:', updateError);
              // Ne pas bloquer le processus de paiement si la mise à jour échoue
            }
            
            onSuccess(response.data);
            break;

          case 'pending':
          case 'processing':
          case 'awaiting_confirmation':
            if (process.env.NODE_ENV === 'development') {
              console.log('⏳ Paiement en cours de traitement...');
            }
            // Continuer la vérification - pas de clearInterval ici
            break;

          case 'failed':
          case 'declined':
            if (process.env.NODE_ENV === 'development') {
              console.log('❌ Paiement échoué');
            }
            clearInterval(checkPaymentStatus);
            onError({
              ...response.data,
              message: 'Le paiement a échoué. Veuillez vérifier vos informations.',
              status: 'failed',
              type: 'error'
            });
            break;

          case 'cancelled':
          case 'cancelled_by_user':
            if (process.env.NODE_ENV === 'development') {
              console.log('🚫 Paiement annulé par l\'utilisateur');
            }
            clearInterval(checkPaymentStatus);
            onError({
              ...response.data,
              message: 'Le paiement a été annulé.',
              status: 'cancelled',
              type: 'info'
            });
            break;

          case 'expired':
          case 'timeout':
            if (process.env.NODE_ENV === 'development') {
              console.log('⏰ Paiement expiré');
            }
            clearInterval(checkPaymentStatus);
            onError({
              ...response.data,
              message: 'Le paiement a expiré. Veuillez réessayer.',
              status: 'expired',
              type: 'warning'
            });
            break;

          default:
            if (process.env.NODE_ENV === 'development') {
              console.log('❓ Statut de paiement inconnu:', paymentStatus);
            }
            clearInterval(checkPaymentStatus);
            onError({
              ...response.data,
              message: `Statut de paiement non géré: ${paymentStatus}`,
              status: paymentStatus
            });
            break;
        }
        
        // Vérifier si c'est un paiement mock
        const isMock = response.data.metadata?.mock || response.data.transaction?.metadata?.mock;
        
        if (isMock && process.env.NODE_ENV === 'development') {
          console.log('🎭 Paiement mock détecté');
        }

        // La logique de vérification redondante a été supprimée
        // Le switch statement gère maintenant tous les cas correctement
      } catch (error) {
        console.log('Vérification du statut en cours...', error.message);
        // Ne pas arrêter la vérification en cas d'erreur temporaire
      }
    }, 30000); // Vérification toutes les 30 secondes (webhooks prioritaires)

    // Retourner un objet pour gérer le processus de paiement
    return {
      remove: () => {
        clearInterval(checkPaymentStatus);
        console.log('Processus de paiement arrêté');
      }
    };
    
  } catch (error) {
    console.error('Erreur lors de l\'intégration directe:', error);
    throw error;
  }
};


export const getMyPayments = async () => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/neero-payments/my-payments`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des paiements Neero:', error);
    throw error;
  }
};

export const getPaymentsByOrder = async (orderId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/neero-payments/order/${orderId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération des paiements de la commande Neero:', error);
    throw error;
  }
};

export const verifyPayment = async (reference) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.post(`${API_URL}/api/neero-payments/verify/${reference}`, {}, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la vérification du paiement Neero:', error);
    throw error;
  }
};

export const getPaymentById = async (paymentId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/neero-payments/${paymentId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération du paiement Neero:', error);
    throw error;
  }
};

export const updatePayment = async (paymentId, paymentData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.patch(`${API_URL}/api/payments/${paymentId}`, paymentData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la mise à jour du paiement:', error);
    throw error;
  }
};

export const deletePayment = async (paymentId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.delete(`${API_URL}/api/payments/${paymentId}`, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la suppression du paiement:', error);
    throw error;
  }
};

// Fonctions utilitaires pour Neero
export const redirectToNeero = (transactionData, customerInfo = null) => {
  try {
    if (process.env.NODE_ENV === 'development') {
      console.log('Données de transaction pour redirection:', transactionData);
    }
    
    // Si on a des informations client, les transmettre à Neero
    if (customerInfo && transactionData.authorization_url) {
      // Construire l'URL avec les paramètres pré-remplis
      const url = new URL(transactionData.authorization_url);
      
      // Ajouter les informations client comme paramètres d'URL
      if (customerInfo.name) {
        url.searchParams.set('customer_name', customerInfo.name);
      }
      if (customerInfo.phone) {
        url.searchParams.set('customer_phone', customerInfo.phone);
      }
      if (customerInfo.email) {
        url.searchParams.set('customer_email', customerInfo.email);
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Redirection vers Neero avec données pré-remplies:', url.toString());
      }
      window.location.href = url.toString();
      return;
    }
    
    // Utiliser directement l'authorization_url de Neero
    if (transactionData.authorization_url) {
      if (process.env.NODE_ENV === 'development') {
        console.log('Redirection vers Neero via authorization_url:', transactionData.authorization_url);
      }
      window.location.href = transactionData.authorization_url;
      return;
    }
    
    // Fallback : utiliser providerReference si pas d'authorization_url
    const reference = transactionData.providerReference || transactionData.reference;
    
    if (!reference) {
      console.error('Aucune référence trouvée dans les données de transaction:', transactionData);
      throw new Error('Référence de paiement manquante');
    }
    
    // URL de redirection vers Neero (fallback) - Développement
    const neeroUrl = `https://pay.dev.neero.io/pay/${reference}`;
    if (process.env.NODE_ENV === 'development') {
      console.log('Redirection vers (fallback):', neeroUrl);
    }
    
    window.location.href = neeroUrl;
  } catch (error) {
    console.error('Erreur lors de la redirection vers Neero:', error);
    throw error;
  }
};

export const processPaymentReturn = async (returnData) => {
  try {
    // Traiter les données de retour de Neero
    if (process.env.NODE_ENV === 'development') {
      console.log('Données de retour du paiement:', returnData);
    }
    
    // Vérifier le statut du paiement
    if (returnData.status === 'success' || returnData.event === 'transaction.success') {
      return { success: true, status: 'success', data: returnData };
    } else if (returnData.status === 'failed' || returnData.event === 'transaction.failed') {
      return { success: false, status: 'failed', data: returnData };
    } else if (returnData.status === 'cancelled' || returnData.event === 'transaction.cancelled') {
      return { success: false, status: 'cancelled', data: returnData };
    }
    
    return { success: true, status: 'pending', data: returnData };
  } catch (error) {
    console.error('Erreur lors du traitement du retour de paiement:', error);
    throw error;
  }
};

// Fonction pour vérifier le statut d'un paiement
export const checkPaymentStatus = async (reference) => {
  try {
    // Essayer d'abord l'endpoint de vérification
    const response = await axios.post(`${API_URL}/api/payments/verify/${reference}`, {}, {
      headers: {
        'API-Key': `${API_KEY}`,
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la vérification du statut:', error);
    throw error;
  }
};

// Fonction alternative pour vérifier le statut via la recherche par référence
export const checkPaymentStatusByReference = async (reference) => {
  try {
    // Essayer de récupérer le paiement par sa référence
    const response = await axios.get(`${API_URL}/api/payments`, {
      headers: {
        'API-Key': `${API_KEY}`,
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
      params: {
        reference: reference
      }
    });
    
    if (response.data && response.data.length > 0) {
      return response.data[0];
    }
    
    throw new Error('Paiement non trouvé');
  } catch (error) {
    console.error('Erreur lors de la vérification du statut par référence:', error);
    throw error;
  }
};

// Fonction pour récupérer un paiement par sa référence Neero
export const getPaymentByProviderReference = async (providerReference) => {
  try {
    const response = await axios.get(`${API_URL}/api/payments/provider-reference/${providerReference}`, {
      headers: {
        'API-Key': `${API_KEY}`,
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la récupération par référence Neero:', error);
    throw error;
  }
};

// 🔥 NOUVEAU : Fonction utilitaire pour récupérer les données utilisateur
const getUserData = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const authToken = localStorage.getItem("authToken");
    
    if (!authToken) {
      throw new Error("Token d'authentification manquant");
    }
    
    return {
      user,
      authToken,
      hasValidData: !!(user.email && (user.name || user.firstName || user.lastName))
    };
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des données utilisateur:', error);
    return {
      user: {},
      authToken: null,
      hasValidData: false
    };
  }
};


// Fonction pour vérifier manuellement le statut depuis le dashboard Neero
export const openNeeroDashboard = (providerReference) => {
  try {
    // Ouvrir le dashboard Neero dans un nouvel onglet
    const dashboardUrl = `https://dashboard.dev.neero.io/transactions/${providerReference}`;
    window.open(dashboardUrl, '_blank');
    
    return true;
  } catch (error) {
    console.error('Erreur lors de l\'ouverture du dashboard:', error);
    return false;
  }
};



// Fonction pour créer un paiement direct avec Neero
export const createDirectPayment = async (paymentData) => {
  const { authToken } = getUserData();
  
  if (!authToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    // Validation des données avant envoi avec valeurs par défaut
    if (!paymentData.orderId) {
      throw new Error('orderId est requis');
    }
    
    if (!paymentData.amount || paymentData.amount <= 0) {
      throw new Error('amount doit être un nombre positif');
    }
    
    if (!paymentData.method) {
      throw new Error('method est requis');
    }
    
    // Fournir des valeurs par défaut pour les champs optionnels
    const validatedPaymentData = {
      orderId: paymentData.orderId,
      amount: paymentData.currency === 'XAF' ? Math.round(paymentData.amount) : parseFloat(paymentData.amount) || 0,
      currency: paymentData.currency || 'XAF',
      method: paymentData.method,
      description: paymentData.description || `Paiement pour la commande ${paymentData.orderId}`,
      customerEmail: paymentData.customerEmail || 'client@example.com',
      customerPhone: paymentData.customerPhone || '+237000000000',
      customerName: paymentData.customerName || 'LeCastor',
      metadata: {
        orderId: paymentData.orderId,
        method: paymentData.method,
        // Ajouter le numéro de paiement mobile money dans les métadonnées
        ...(paymentData.method === 'mobile_money' && { mobileMoneyPhone: paymentData.customerPhone || '+237000000000' })
      }
    };

    const response = await axios.post(`${API_URL}/api/payments`, validatedPaymentData, {
      headers: {
        "Content-Type": "application/json",
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${authToken}`,
      },
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      if (error.response.data && error.response.data.message) {
        console.error('Message d\'erreur:', error.response.data.message);
      }
      if (error.response.data && error.response.data.error) {
        console.error('Erreur détaillée:', error.response.data.error);
      }
    }
    throw error;
  }
};

// Fonction pour intégrer Neero directement sans redirection
export const integrateNeeroDirectly = async (paymentData, onSuccess, onError, onClose) => {
  try {
    // Créer le paiement direct via notre API backend
    const paymentResponse = await createDirectPayment(paymentData);
    
    if (!paymentResponse || !paymentResponse.providerReference) {
      throw new Error('Référence de paiement manquante dans la réponse');
    }
    
    // Vérifier périodiquement le statut du paiement
    let checkCount = 0;
    const maxChecks = 60; // 60 vérifications (30 minutes)
    const startTime = Date.now();
    const maxPendingTime = 25 * 60 * 1000; // 25 minutes maximum
    
    const checkPaymentStatus = setInterval(async () => {
      checkCount++;
      const elapsedTime = Date.now() - startTime;
      
      // Vérifier si on dépasse la limite de temps pour les statuts pending
      if (elapsedTime > maxPendingTime) {
        clearInterval(checkPaymentStatus);
        onError({ 
          message: 'Le paiement est resté en attente trop longtemps. Vérifiez le dashboard Neero.',
          status: 'timeout',
          type: 'warning'
        });
        return;
      }
      
      if (checkCount > maxChecks) {
        clearInterval(checkPaymentStatus);
        onError({ 
          message: 'Délai d\'attente dépassé pour la vérification du paiement',
          status: 'timeout',
          type: 'warning'
        });
        return;
      }
      
      try {
        // Vérifier le statut du paiement
        const response = await getPaymentByProviderReference(paymentResponse.providerReference);
        
        // Interpréter les vrais statuts Neero selon leur API
        switch (response.status?.toLowerCase()) {
          case 'success':
          case 'completed':
          case 'approved':
          case 'paid':
            clearInterval(checkPaymentStatus);
            
            // Mettre à jour le statut de la commande après un paiement réussi
            try {
              if (paymentData.orderId) {
                await updateOrderStatusAfterPayment(paymentData.orderId, 'Payée');
              }
            } catch (updateError) {
              console.warn('Erreur lors de la mise à jour du statut de la commande:', updateError);
            }
            
            onSuccess(response);
            break;

          case 'pending':
          case 'processing':
          case 'awaiting_confirmation':
          case 'initiated':
            // Continuer la vérification - pas de clearInterval ici
            break;

          case 'failed':
          case 'declined':
          case 'rejected':
          case 'error':
            clearInterval(checkPaymentStatus);
            onError({
              message: 'Le paiement a échoué. Vérifiez le dashboard Neero pour plus de détails.',
              status: 'failed',
              type: 'error',
              details: response
            });
            break;

          case 'cancelled':
          case 'canceled':
            clearInterval(checkPaymentStatus);
            onError({
              message: 'Le paiement a été annulé.',
              status: 'cancelled',
              type: 'info',
              details: response
            });
            break;

          case 'expired':
            clearInterval(checkPaymentStatus);
            onError({
              message: 'Le paiement a expiré. Veuillez réessayer.',
              status: 'expired',
              type: 'warning',
              details: response
            });
            break;

          default:
            // Pour les statuts inconnus, continuer la vérification
            // mais logger pour le débogage
            if (response.status) {
              console.log('Statut Neero non reconnu:', response.status);
            }
            break;
        }
      } catch (error) {
        console.error('Erreur lors de la vérification du statut:', error);
        // Ne pas arrêter le polling immédiatement en cas d'erreur de vérification
        // Mais si l'erreur est persistante, le timeout finira par s'activer
      }
    }, 60000); // Vérifier toutes les 60 secondes (webhooks prioritaires)

    return {
      stopPolling: () => clearInterval(checkPaymentStatus)
    };
  } catch (error) {
    onError(error);
    throw error;
  }
};

// Export par défaut pour compatibilité
const paymentService = {
  createPayment,
  getMyPayments,
  getPaymentsByOrder,
  verifyPayment,
  getPaymentById,
  updatePayment,
  deletePayment,
  redirectToNeero,
  processPaymentReturn,
  processPaymentInBackground,
  integrateNeeroDirectly,
  checkPaymentStatus,
  checkPaymentStatusByReference,
  getPaymentByProviderReference,
  updateOrderStatusAfterPayment,
  createDirectPayment,
  openNeeroDashboard
};

export default paymentService;