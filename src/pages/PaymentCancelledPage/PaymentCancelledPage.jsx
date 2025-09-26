import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { XCircle, AlertTriangle, RefreshCw, Home, ShoppingCart } from 'lucide-react';

const PaymentCancelledPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const reason = searchParams.get('reason') || 'Paiement annulé';

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header d'échec */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Paiement non finalisé
          </h1>
          <p className="text-gray-600 text-lg">
            {reason === 'Paiement annulé' 
              ? 'Vous avez annulé le processus de paiement.'
              : reason
            }
          </p>
        </div>

        {/* Informations */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Que s'est-il passé ?
          </h2>
          
          <div className="space-y-3 text-gray-600">
            <p>
              Votre commande a été créée mais le paiement n'a pas pu être finalisé. 
              Cela peut arriver pour plusieurs raisons :
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Annulation volontaire du processus de paiement</li>
              <li>Problème technique temporaire</li>
              <li>Expiration de la session de paiement</li>
              <li>Problème de connexion</li>
            </ul>
          </div>
        </div>

        {/* Actions recommandées */}
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-blue-900 mb-4">
            Que pouvez-vous faire ?
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <RefreshCw className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-blue-900">Réessayer le paiement</h3>
                <p className="text-sm text-blue-700">
                  Votre commande est sauvegardée, vous pouvez réessayer le paiement.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <ShoppingCart className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-green-900">Paiement à la livraison</h3>
                <p className="text-sm text-green-700">
                  Choisir le paiement en espèces lors de la livraison.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button
            onClick={() => navigate('/checkout')}
            className="flex-1 bg-primary text-white py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-5 h-5" />
            Réessayer le paiement
          </button>
          
          <button
            onClick={() => navigate('/cart')}
            className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-5 h-5" />
            Retour au panier
          </button>
        </div>

        <div className="flex justify-center">
          <button
            onClick={() => navigate('/')}
            className="bg-gray-100 text-gray-700 py-3 px-6 rounded-lg hover:bg-gray-200 transition-colors font-medium flex items-center gap-2"
          >
            <Home className="w-5 h-5" />
            Retour à l'accueil
          </button>
        </div>

        {/* Message d'aide */}
        <div className="text-center mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-600 text-sm">
            Besoin d'aide ? Contactez notre service client au 
            <span className="font-medium text-primary"> +237 XXX XXX XXX</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelledPage;
