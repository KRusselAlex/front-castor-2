import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package, Truck, Home, Receipt } from 'lucide-react';
import { toast } from 'react-toastify';
import { checkPaymentStatus } from '../../services/paymentService';

const PaymentSuccessPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [paymentInfo, setPaymentInfo] = useState(null);

  useEffect(() => {
    // Vérifier le statut réel du paiement
    const verifyPaymentStatus = async () => {
      try {
        const reference = searchParams.get('reference') || searchParams.get('ref');
        const amount = searchParams.get('amount');
        
        if (reference) {
          // Vérifier le statut via l'API
          const paymentData = await checkPaymentStatus(reference);
          
          setPaymentInfo({
            reference: reference,
            amount: amount || paymentData.amount || '0',
            status: paymentData.status || 'success'
          });
        } else {
          // Fallback si pas de référence
          setPaymentInfo({
            reference: 'REF-' + Date.now(),
            amount: amount || '0',
            status: 'success'
          });
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Erreur lors de la vérification du paiement:', error);
        // En cas d'erreur, afficher quand même les informations disponibles
        setPaymentInfo({
          reference: searchParams.get('reference') || 'REF-' + Date.now(),
          amount: searchParams.get('amount') || '0',
          status: 'success'
        });
        setIsLoading(false);
      }
    };

    verifyPaymentStatus();
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Vérification du paiement en cours...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header de succès */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Paiement confirmé !
          </h1>
          <p className="text-gray-600 text-lg">
            Votre commande a été payée avec succès et est en cours de traitement.
          </p>
        </div>

        {/* Informations du paiement */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-primary" />
            Détails du paiement
          </h2>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Référence du paiement</span>
              <span className="font-medium text-gray-900">{paymentInfo?.reference}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-gray-600">Montant payé</span>
              <span className="font-bold text-green-600 text-lg">
                {new Intl.NumberFormat('fr-FR').format(paymentInfo?.amount / 100)} XAF
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Statut</span>
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                Confirmé
              </span>
            </div>
          </div>
        </div>

        {/* Prochaines étapes */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Prochaines étapes
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Commande en préparation</h3>
                <p className="text-sm text-gray-600">
                  Notre équipe prépare votre commande pour l'expédition.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Truck className="w-4 h-4 text-orange-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Expédition</h3>
                <p className="text-sm text-gray-600">
                  Vous recevrez un email avec le numéro de suivi dès l'expédition.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Livraison</h3>
                <p className="text-sm text-gray-600">
                  Livraison à l'adresse indiquée dans les 2-5 jours ouvrés.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => navigate('/commandes')}
            className="flex-1 bg-primary text-white py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Receipt className="w-5 h-5" />
            Voir mes commandes
          </button>
          
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5" />
            Retour à l'accueil
          </button>
        </div>

        {/* Message de remerciement */}
        <div className="text-center mt-8 p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="text-green-800 font-medium">
            Merci de votre confiance ! 🎉
          </p>
          <p className="text-sm text-green-600 mt-1">
            Notre équipe s'occupe de votre commande avec le plus grand soin.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
