import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { processPaymentReturn, checkPaymentStatus } from '../../services/paymentService';

const PaymentCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('processing'); // 'processing', 'success', 'error'
  const [message, setMessage] = useState('Traitement du paiement en cours...');
  const [paymentData, setPaymentData] = useState(null);

  useEffect(() => {
    handlePaymentCallback();
  }, []);

  const handlePaymentCallback = async () => {
    try {
      // Récupérer les paramètres de l'URL
      const reference = searchParams.get('reference');
      const status = searchParams.get('status');
      const event = searchParams.get('event');
      
      console.log('Callback de paiement reçu:', { reference, status, event });

      if (!reference) {
        setStatus('error');
        setMessage('Référence de paiement manquante');
        return;
      }

      // Traiter le retour de paiement
      const result = await processPaymentReturn({ reference, status, event });
      
      if (result.success) {
        setStatus('success');
        setMessage('Paiement traité avec succès');
        setPaymentData(result.data);
        
        // Rediriger vers la page de succès après 3 secondes
        setTimeout(() => {
          navigate('/payment-success', { 
            state: { 
              paymentData: result.data,
              reference: reference 
            } 
          });
        }, 3000);
      } else {
        setStatus('error');
        setMessage(`Paiement échoué: ${result.status}`);
        
        // Rediriger vers la page d'échec après 3 secondes
        setTimeout(() => {
          navigate('/payment-cancelled', { 
            state: { 
              paymentData: result.data,
              reference: reference,
              reason: result.status 
            } 
          });
        }, 3000);
      }
    } catch (error) {
      console.error('Erreur lors du traitement du callback:', error);
      setStatus('error');
      setMessage('Erreur lors du traitement du paiement');
      
      // Rediriger vers la page d'échec après 3 secondes
      setTimeout(() => {
        navigate('/payment-cancelled', { 
          state: { 
            error: error.message 
          } 
        });
      }, 3000);
    }
  };

  const renderStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <Loader className="w-16 h-16 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'error':
        return <XCircle className="w-16 h-16 text-red-500" />;
      default:
        return <AlertCircle className="w-16 h-16 text-yellow-500" />;
    }
  };

  const renderStatusMessage = () => {
    switch (status) {
      case 'processing':
        return 'Traitement en cours...';
      case 'success':
        return 'Paiement traité avec succès !';
      case 'error':
        return 'Erreur lors du traitement';
      default:
        return 'Statut inconnu';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="mb-6">
          {renderStatusIcon()}
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          {renderStatusMessage()}
        </h1>
        
        <p className="text-gray-600 mb-6">
          {message}
        </p>
        
        {status === 'processing' && (
          <div className="animate-pulse">
            <div className="h-2 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 bg-gray-200 rounded mb-2"></div>
            <div className="h-2 bg-gray-200 rounded w-3/4"></div>
          </div>
        )}
        
        {status === 'success' && paymentData && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-green-800">
              Référence: {paymentData.reference || 'N/A'}
            </p>
            {paymentData.amount && (
              <p className="text-sm text-green-800">
                Montant: {paymentData.amount} {paymentData.currency || 'XAF'}
              </p>
            )}
          </div>
        )}
        
        {status === 'error' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-red-800">
              Une erreur s'est produite lors du traitement du paiement.
            </p>
          </div>
        )}
        
        <div className="text-sm text-gray-500">
          Redirection automatique en cours...
        </div>
      </div>
    </div>
  );
};

export default PaymentCallbackPage;
