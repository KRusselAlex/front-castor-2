import React, { useEffect, useState, useRef } from 'react';
import { X, Loader, CheckCircle, XCircle, XCircle as CancelIcon, Smartphone, CreditCard } from 'lucide-react';
import { 
  integrateNeeroDirectly, 
  processNeeroPaymentInBackground, 
  cancelNeeroPaymentDirect
} from '../../services/neeroPaymentService';

const NeeroPayModal = ({ 
  isOpen, 
  onClose, 
  paymentData, 
  onSuccess, 
  onError, 
  onClose: onModalClose 
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('idle'); // 'idle', 'processing', 'success', 'failed'
  const [error, setError] = useState(null);
  const [neeroInstance, setNeeroInstance] = useState(null);
  const [showDirectForm, setShowDirectForm] = useState(false);
  const [currentPaymentReference, setCurrentPaymentReference] = useState(null);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [currentPaymentData, setCurrentPaymentData] = useState(null);
  const [isAlreadyCancelled, setIsAlreadyCancelled] = useState(false);
  const [stopPaymentCheck, setStopPaymentCheck] = useState(null);
  const [showMobileMoneyInstructions, setShowMobileMoneyInstructions] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isOpen && paymentData) {
      initializePayment();
    }
    
    // Cleanup lors de la fermeture du modal
    return () => {
      if (neeroInstance && neeroInstance.close) {
        neeroInstance.close();
      }
    };
  }, [isOpen, paymentData]);

  const initializePayment = async () => {
    // Éviter les initialisations multiples
    if (isInitialized) {
      console.log('🔄 Paiement déjà initialisé, ignoré');
      return;
    }

    try {
      setIsLoading(true);
      setPaymentStatus('processing');
      setError(null);
      setCurrentPaymentData(paymentData); // Stocker les données pour l'annulation
      setIsAlreadyCancelled(false); // Réinitialiser le flag d'annulation
      setIsInitialized(true); // Marquer comme initialisé
      
      // Validation des données avant de continuer
      if (!paymentData.orderId) {
        throw new Error('ID de commande manquant');
      }
      
      if (!paymentData.amount || paymentData.amount <= 0) {
        throw new Error('Montant invalide');
      }
      
      if (!paymentData.method) {
        throw new Error('Méthode de paiement manquante');
      }
      
      if (!paymentData.customerEmail) {
        throw new Error('Email client manquant');
      }
      
      if (!paymentData.customerPhone) {
        throw new Error('Téléphone client manquant');
      }
      
      if (!paymentData.customerName) {
        throw new Error('Nom client manquant');
      }
      
      // Procéder directement au paiement
      if (paymentData.method === 'mobile_money') {
        const instance = await integrateNeeroDirectly(
          paymentData,
          // Callback de succès
          (successResponse) => {
            handleSuccess(successResponse);
          },
          // Callback d'erreur
          (errorResponse) => {
            handleError(errorResponse);
          },
          // Callback de fermeture
          () => {
            setPaymentStatus('idle');
          }
        );

        setNeeroInstance(instance);
        
        // Stocker la fonction d'arrêt de vérification
        if (instance && instance.stopPaymentCheck) {
          setStopPaymentCheck(instance.stopPaymentCheck);
        }
        
        // Mettre à jour les données de paiement avec les références
        if (instance && instance.paymentData) {
          setCurrentPaymentData(instance.paymentData);
          setCurrentPaymentReference(instance.paymentData.providerReference || instance.paymentData.reference);
        }
        
        setIsLoading(false);
        
        // Pour mobile money, afficher les instructions
        if (paymentData.method === 'mobile_money') {
          setShowMobileMoneyInstructions(true);
          setPaymentStatus('processing');
        } else {
          setPaymentStatus('processing');
        }
        
      } else {
        // Pour carte bancaire, afficher le formulaire
        setShowDirectForm(true);
        setIsLoading(false);
        setPaymentStatus('idle');
      }
      
    } catch (error) {
      setPaymentStatus('failed');
      setError({
        message: error.message || 'Erreur lors de l\'initialisation du paiement',
        type: 'error',
        details: error
      });
      setIsLoading(false);
    }
  };

  const handleSuccess = (response) => {
    console.log('✅ Paiement Neero réussi:', response);
    setPaymentStatus('success');
    setError(null);
    
    // Appeler le callback de succès du parent
    if (onSuccess) {
      onSuccess(response);
    }
  };

  const handleError = (response) => {
    console.error('❌ Erreur de paiement Neero:', response);
    
    // Si c'est une annulation (automatique ou manuelle), traiter différemment
    if (response.type === 'cancelled') {
      // Éviter les appels multiples si déjà annulé
      if (isAlreadyCancelled) {
        console.log('🚫 Annulation déjà traitée, ignorée');
        return;
      }
      
      console.log('🚫 Annulation détectée, mise à jour du statut');
      setIsAlreadyCancelled(true);
      setPaymentStatus('cancelled');
      setError(null);
      setShowMobileMoneyInstructions(false);
      
      // Afficher le message de confirmation pendant 3 secondes puis fermer la modale
      setTimeout(() => {
        closeModal();
        // Appeler le callback d'erreur avec le statut d'annulation après fermeture
        if (onError) {
          onError(response);
        }
      }, 3000);
    } else {
      // Pour les vraies erreurs, traiter normalement
      setPaymentStatus('failed');
      setError({
        message: response.message || 'Erreur lors du paiement',
        type: response.type || 'error',
        details: response
      });
      
      // Appeler le callback d'erreur du parent
      if (onError) {
        onError(response);
      }
    }
  };

  const handleClose = () => {
    if (paymentStatus === 'processing') {
      setShowConfirmClose(true);
    } else {
      closeModal();
    }
  };

  const closeModal = () => {
    if (neeroInstance && neeroInstance.close) {
      neeroInstance.close();
    }
    setPaymentStatus('idle');
    setError(null);
    setShowDirectForm(false);
    setShowConfirmClose(false);
    setIsInitialized(false);
    if (onModalClose) {
      onModalClose();
    }
  };

  const handleRetry = () => {
    setError(null);
    setPaymentStatus('idle');
    setIsInitialized(false);
    initializePayment();
  };





  const handleCancelPayment = async () => {
    if (!currentPaymentData && !currentPaymentReference) {
      console.error('Aucune donnée de paiement disponible pour l\'annulation');
      return;
    }

    try {
      setIsCancelling(true);
      
      // Préparer les données d'annulation avec toutes les références disponibles
      const cancelData = {
        ...currentPaymentData,
        reference: currentPaymentReference || currentPaymentData?.reference,
        providerReference: currentPaymentReference || currentPaymentData?.providerReference,
        paymentId: currentPaymentData?.paymentId || currentPaymentData?.reference
      };

      console.log('🚫 Tentative d\'annulation du paiement:', cancelData);
      
      // Annuler le paiement
      const result = await cancelNeeroPaymentDirect(cancelData);
      
      console.log('✅ Paiement annulé avec succès:', result);
      
      // Arrêter la vérification périodique du statut
      if (stopPaymentCheck && !isAlreadyCancelled) {
        stopPaymentCheck();
        console.log('🛑 Vérification du statut arrêtée après annulation manuelle');
      }
      
      // Utiliser la même logique que handleError pour les annulations
      handleError({
        message: 'Paiement annulé avec succès',
        type: 'cancelled',
        status: 'cancelled',
        details: result
      });
      
    } catch (error) {
      console.error('❌ Erreur lors de l\'annulation du paiement:', error);
      setError({
        message: error.message || 'Erreur lors de l\'annulation du paiement',
        type: 'error',
        details: error
      });
    } finally {
      setIsCancelling(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Paiement</h2>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading && (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-3 text-gray-600">Initialisation du paiement...</span>
            </div>
          )}

          {showMobileMoneyInstructions && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Vérifiez votre téléphone
              </h3>
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-orange-700 text-center">
                  📱 <strong>Vous devriez recevoir un SMS</strong><br/>
                  pour confirmer la transaction
                </p>
              </div>
              {currentPaymentReference && (
                <p className="text-xs text-gray-500 mb-4">
                  Réf: {currentPaymentReference}
                </p>
              )}
              
              {/* Indicateur de chargement */}
              <div className="mb-4">
                <div className="flex items-center justify-center">
                  <Loader className="w-5 h-5 animate-spin text-blue-600 mr-2" />
                  <span className="text-sm text-gray-600">Vérification du statut en cours...</span>
                </div>
              </div>
              
              <div className="flex justify-center">
                <button
                  onClick={handleCancelPayment}
                  disabled={isCancelling}
                  className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center disabled:opacity-50"
                >
                  {isCancelling ? (
                    <Loader className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <CancelIcon className="w-4 h-4 mr-1" />
                  )}
                  Annuler
                </button>
              </div>
            </div>
          )}

          {paymentStatus === 'processing' && !isLoading && !showMobileMoneyInstructions && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Loader className="w-8 h-8 animate-spin text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Paiement en cours
              </h3>
              <p className="text-gray-600 mb-4">
                Vérification automatique du statut de votre paiement en cours...
              </p>
              {currentPaymentReference && (
                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <p className="text-sm text-gray-600">
                    <strong>Référence:</strong> {currentPaymentReference}
                  </p>
                </div>
              )}
              <div className="flex justify-center space-x-2">
                <button
                  onClick={handleRetry}
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Vérifier le statut
                </button>
                <button
                  onClick={handleCancelPayment}
                  disabled={isCancelling}
                  className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center disabled:opacity-50"
                >
                  {isCancelling ? (
                    <Loader className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <CancelIcon className="w-4 h-4 mr-1" />
                  )}
                  Annuler
                </button>
              </div>
            </div>
          )}

          {paymentStatus === 'success' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Paiement réussi!
              </h3>
              <p className="text-gray-600 mb-4">
                Votre paiement a été traité avec succès.
              </p>
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Fermer
              </button>
            </div>
          )}

          {paymentStatus === 'cancelled' && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                ✅ Paiement annulé avec succès
              </h3>
              <p className="text-gray-600 mb-4">
                Le paiement a été annulé. La modale se fermera automatiquement.
              </p>
              <div className="text-xs text-gray-500 mb-4">
                Fermeture automatique dans 3 secondes...
              </div>
              <button
                onClick={closeModal}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Fermer maintenant
              </button>
            </div>
          )}

          {paymentStatus === 'failed' && error && (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Paiement échoué
              </h3>
              <p className="text-gray-600 mb-4">
                {error.message}
              </p>
              <div className="flex justify-center space-x-2">
                <button
                  onClick={handleRetry}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Réessayer
                </button>
                <button
                  onClick={closeModal}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          )}

          {showDirectForm && (
            <div className="py-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Paiement par carte bancaire
              </h3>
              <p className="text-gray-600 mb-6">
                Le paiement par carte bancaire sera bientôt disponible.
              </p>
              <div className="flex justify-center space-x-2">
                <button
                  onClick={() => setShowDirectForm(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Retour
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Confirmation de fermeture */}
        {showConfirmClose && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Confirmer la fermeture
              </h3>
              <p className="text-gray-600 mb-4">
                Un paiement est en cours. Êtes-vous sûr de vouloir fermer cette fenêtre?
              </p>
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => setShowConfirmClose(false)}
                  className="px-4 py-2 text-sm bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={closeModal}
                  className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NeeroPayModal;
