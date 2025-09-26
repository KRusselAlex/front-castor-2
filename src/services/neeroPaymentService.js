import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const API_KEY = process.env.REACT_APP_API_KEY || 'your-api-key';

// Configuration Neero (Développement)
const NEERO_CONFIG = {
  publicKey: process.env.REACT_APP_NEERO_PUBLIC_KEY || 'pk_test_neero',
  baseUrl: 'https://api.dev.neero.io',
  paymentUrl: 'https://pay.dev.neero.io',
};

/**
 * Créer un paiement avec Neero
 */
export const createNeeroPayment = async (paymentData) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.post(`${API_URL}/api/payments`, paymentData, {
      headers: {
        "API-Key": `${API_KEY}`,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la création du paiement Neero:', error);
    throw error;
  }
};

/**
 * Intégrer Neero directement dans une modale
 */
export const integrateNeeroDirectly = async (paymentData, onSuccess, onError, onClose) => {
  try {
    console.log('🚀 Initialisation du paiement Neero avec les données:', paymentData);

    // Créer le paiement via notre API
    const paymentResponse = await createNeeroPayment(paymentData);
    
    console.log('✅ Paiement créé avec succès:', paymentResponse);

    // Log détaillé de la réponse pour le debugging
    console.log('🔍 Réponse complète du backend:', paymentResponse);
    
    // Vérifier si une URL de paiement est disponible
    if (paymentResponse.hasPaymentUrl && paymentResponse.paymentUrl) {
      console.log('🌐 URL de paiement disponible, redirection vers Neero:', paymentResponse.paymentUrl);
      
      // Rediriger l'utilisateur vers l'URL de paiement Neero
      window.open(paymentResponse.paymentUrl, '_blank');
      
      // Stocker les références pour le suivi
      const enhancedPaymentData = {
        ...paymentData,
        reference: paymentResponse.reference,
        providerReference: paymentResponse.providerReference,
        paymentId: paymentResponse.paymentId || paymentResponse.reference,
        paymentUrl: paymentResponse.paymentUrl
      };
      
      // Démarrer le suivi en arrière-plan
      const stopPaymentCheck = processNeeroPaymentInBackground(enhancedPaymentData, onSuccess, onError);
      
      return {
        paymentData: enhancedPaymentData,
        stopPaymentCheck: stopPaymentCheck,
        updateReferences: (references) => {
          Object.assign(enhancedPaymentData, references);
        }
      };
    } 
    // Traitement en arrière-plan (cas normal pour Neero mobile money)
    else if (paymentResponse.providerReference) {
      console.log('✅ Paiement créé avec succès, référence:', paymentResponse.providerReference);
      
      if (paymentResponse.requiresBackgroundProcessing) {
        console.log('ℹ️ Neero: Utilisation du traitement en arrière-plan (pas d\'URL de paiement disponible)');
        console.log('ℹ️ Pour les URLs de paiement, utilisez les "liens de paiement" via l\'interface Neero');
        console.log('🔔 Les webhooks Neero sont configurés pour les notifications en temps réel');
        console.log('⚡ Webhooks prioritaires - Polling de fallback activé (toutes les 30 secondes)');
        console.log('📡 URL webhook: https://cf42bdf139ad.ngrok-free.app/api/webhooks/neero');
      } else {
        console.log('🔄 Début du traitement en arrière-plan...');
      }
      
      // Stocker les références dans les données de paiement pour l'annulation
      const enhancedPaymentData = {
        ...paymentData,
        reference: paymentResponse.reference,
        providerReference: paymentResponse.providerReference,
        paymentId: paymentResponse.paymentId || paymentResponse.reference,
        requiresBackgroundProcessing: paymentResponse.requiresBackgroundProcessing || false
      };
      
      // Utiliser directement le traitement en arrière-plan
      const stopPaymentCheck = processNeeroPaymentInBackground(enhancedPaymentData, onSuccess, onError);
      
      // Retourner un objet avec les données enrichies et la fonction d'arrêt
      return {
        paymentData: enhancedPaymentData,
        stopPaymentCheck: stopPaymentCheck,
        updateReferences: (references) => {
          Object.assign(enhancedPaymentData, references);
        }
      };
    } else {
      throw new Error('Référence de paiement manquante dans la réponse');
    }

  } catch (error) {
    console.error('❌ Erreur lors de l\'intégration Neero:', error);
    onError({
      message: error.message || 'Erreur lors de l\'initialisation du paiement',
      type: 'error',
      details: error
    });
    throw error;
  }
};

/**
 * Vérifier le statut d'un paiement
 */
export const verifyNeeroPayment = async (reference) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.post(
      `${API_URL}/api/payments/verify/${reference}`,
      {},
      {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Erreur lors de la vérification du paiement Neero:', error);
    throw error;
  }
};

/**
 * Récupérer les paiements de l'utilisateur
 */
export const getMyNeeroPayments = async () => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/payments/my-payments`, {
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

/**
 * Récupérer les paiements d'une commande
 */
export const getNeeroPaymentsByOrder = async (orderId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/payments/order/${orderId}`, {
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

/**
 * Récupérer un paiement par ID
 */
export const getNeeroPaymentById = async (paymentId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    const response = await axios.get(`${API_URL}/api/payments/${paymentId}`, {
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

/**
 * Traiter le paiement en arrière-plan avec vérification périodique
 */
export const processNeeroPaymentInBackground = async (paymentData, onSuccess, onError) => {
  let isStopped = false; // Flag pour arrêter la vérification
  const startTime = Date.now(); // Temps de début
  const maxDuration = 30 * 60 * 1000; // 30 minutes maximum
  let attemptCount = 0; // Compteur de tentatives
  const maxAttempts = 60; // Maximum 60 tentatives (30 minutes avec vérification toutes les 30s)
  
  // Le webhook met à jour la base de données, le polling détectera le changement

  try {
    console.log('🔄 Traitement du paiement Neero en arrière-plan...');

    // Le paiement a déjà été créé, utiliser les données existantes
    if (!paymentData.reference) {
      throw new Error('Référence de paiement manquante dans les données');
    }

    console.log('✅ Utilisation du paiement existant, référence:', paymentData.reference);

    // Vérifier le statut périodiquement
    const checkPaymentStatus = async () => {
      // Vérifier si le processus a été arrêté
      if (isStopped) {
        console.log('🛑 Vérification du statut arrêtée');
        return;
      }
      
      // Vérifier les limites de temps et de tentatives
      const elapsedTime = Date.now() - startTime;
      attemptCount++;
      
      if (elapsedTime > maxDuration) {
        console.log(`⏰ Limite de temps atteinte (${Math.ceil(elapsedTime / 60000)} minutes), arrêt de la vérification`);
        isStopped = true;
        onError({
          type: 'timeout',
          message: 'Paiement en attente trop longtemps',
          details: { elapsedTime, maxDuration }
        });
        return;
      }
      
      if (attemptCount > maxAttempts) {
        console.log(`🔄 Limite de tentatives atteinte (${attemptCount}/${maxAttempts}), arrêt de la vérification`);
        isStopped = true;
        onError({
          type: 'max_attempts',
          message: 'Nombre maximum de tentatives atteint',
          details: { attemptCount, maxAttempts }
        });
        return;
      }
      
      console.log(`🔍 Tentative ${attemptCount}/${maxAttempts} - Temps écoulé: ${Math.ceil(elapsedTime / 1000)}s (Webhooks prioritaires)`);
      
      try {
        // Utiliser la providerReference (ID Neero) pour la vérification, pas notre référence interne
        const referenceToUse = paymentData.providerReference || paymentData.reference;
        console.log('🔍 Vérification du statut avec la référence:', referenceToUse);
        const statusResponse = await verifyNeeroPayment(referenceToUse);
        
        console.log('📊 Statut du paiement:', statusResponse.status);

        switch (statusResponse.status) {
          case 'success':
            console.log('✅ Paiement réussi!');
            
            // Mettre à jour le statut de la commande après un paiement réussi
            try {
              if (paymentData.orderId) {
                await updateOrderStatusAfterPayment(paymentData.orderId, 'Payée');
                console.log('✅ Statut de la commande mis à jour avec succès');
              }
            } catch (updateError) {
              console.warn('⚠️ Erreur lors de la mise à jour du statut de la commande:', updateError);
            }
            
            isStopped = true; // Arrêter la vérification
            onSuccess(statusResponse);
            break;

          case 'pending':
          case 'processing':
          case 'awaiting_confirmation':
            console.log('⏳ Paiement en cours de traitement...');
            // Continuer la vérification (fallback moins fréquent car webhooks sont prioritaires)
            setTimeout(checkPaymentStatus, 30000); // Vérifier toutes les 30 secondes (webhooks prioritaires)
            break;

          case 'failed':
          case 'declined':
            console.log('❌ Paiement échoué');
            isStopped = true; // Arrêter la vérification
            onError({
              message: statusResponse.failureReason || 'Paiement échoué',
              type: 'error',
              details: statusResponse
            });
            break;

          case 'cancelled':
            console.log('🚫 Paiement annulé');
            isStopped = true; // Arrêter la vérification
            onError({
              message: 'Paiement annulé par l\'utilisateur',
              type: 'cancelled',
              details: statusResponse
            });
            break;

          case 'expired':
            console.log('⏰ Paiement expiré');
            isStopped = true; // Arrêter la vérification
            onError({
              message: 'Paiement expiré',
              type: 'expired',
              details: statusResponse
            });
            break;

          default:
            console.log('❓ Statut inconnu:', statusResponse.status);
            // Continuer la vérification pour les statuts inconnus (fallback)
            setTimeout(checkPaymentStatus, 30000); // Vérifier toutes les 30 secondes (webhooks prioritaires)
            break;
        }
      } catch (error) {
        console.error('❌ Erreur lors de la vérification du statut:', error);
        onError({
          message: 'Erreur lors de la vérification du paiement',
          type: 'error',
          details: error
        });
      }
    };

    // Démarrer la vérification après 3 secondes
    setTimeout(checkPaymentStatus, 3000);

    // Retourner une fonction pour arrêter la vérification
    return () => {
      isStopped = true;
      console.log('🛑 Vérification du paiement arrêtée manuellement');
    };

  } catch (error) {
    console.error('❌ Erreur lors du traitement du paiement:', error);
    onError({
      message: error.message || 'Erreur lors de l\'initialisation du paiement',
      type: 'error',
      details: error
    });
  }
};

/**
 * Mettre à jour le statut d'une commande après paiement
 */
const updateOrderStatusAfterPayment = async (orderId, status) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    await axios.patch(
      `${API_URL}/api/orders/${orderId}`,
      { status },
      {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut de la commande:', error);
    throw error;
  }
};

/**
 * Ouvrir le tableau de bord Neero
 */
export const openNeeroDashboard = () => {
  window.open('https://dashboard.dev.neero.io', '_blank');
};

/**
 * Annuler un paiement
 */
export const cancelNeeroPayment = async (paymentId) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    console.log('🚫 Annulation du paiement:', paymentId);
    
    const response = await axios.post(
      `${API_URL}/api/payments/${paymentId}/cancel`,
      {},
      {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    
    console.log('✅ Paiement annulé avec succès:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Erreur lors de l\'annulation du paiement:', error);
    throw error;
  }
};

/**
 * Annuler un paiement par référence
 */
export const cancelNeeroPaymentByReference = async (reference) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    console.log('🚫 Annulation du paiement par référence:', reference);
    
    const response = await axios.post(
      `${API_URL}/api/payments/reference/${reference}/cancel`,
      {},
      {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    
    console.log('✅ Paiement annulé avec succès:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Erreur lors de l\'annulation du paiement par référence:', error);
    throw error;
  }
};

/**
 * Annuler un paiement par providerReference (référence Neero)
 */
export const cancelNeeroPaymentByProviderReference = async (providerReference) => {
  const accessToken = localStorage.getItem("authToken");
  if (!accessToken) {
    throw new Error("Token d'authentification manquant");
  }

  try {
    console.log('🚫 Annulation du paiement par providerReference:', providerReference);
    
    const response = await axios.post(
      `${API_URL}/api/payments/provider-reference/${providerReference}/cancel`,
      {},
      {
        headers: {
          "API-Key": `${API_KEY}`,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    
    console.log('✅ Paiement annulé avec succès:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Erreur lors de l\'annulation du paiement par providerReference:', error);
    throw error;
  }
};

/**
 * Annuler un paiement directement via Neero
 */
export const cancelNeeroPaymentDirect = async (paymentData) => {
  try {
    console.log('🚫 Annulation directe du paiement Neero:', paymentData);
    
    // Essayer d'annuler par providerReference d'abord
    if (paymentData.providerReference) {
      return await cancelNeeroPaymentByProviderReference(paymentData.providerReference);
    }
    
    // Sinon, essayer par référence interne
    if (paymentData.reference) {
      return await cancelNeeroPaymentByReference(paymentData.reference);
    }
    
    // En dernier recours, par ID
    if (paymentData.paymentId) {
      return await cancelNeeroPayment(paymentData.paymentId);
    }
    
    throw new Error('Aucune référence de paiement trouvée pour l\'annulation');
  } catch (error) {
    console.error('❌ Erreur lors de l\'annulation directe du paiement:', error);
    throw error;
  }
};

