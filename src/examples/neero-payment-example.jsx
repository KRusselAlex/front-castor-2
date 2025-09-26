import React, { useState } from 'react';
import { createDirectPayment, integrateNeeroDirectly } from '../services/paymentService';
import { makeRequest } from '../utils/makeRequest';

/**
 * Exemple d'utilisation de votre requête curl Neero dans React
 * Correspondant exactement à votre requête curl
 */
const NeeroPaymentExample = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Exemple de données correspondant à votre requête curl
  const paymentData = {
    orderId: "CMD12345",
    amount: 5000,
    currency: "XAF",
    method: "mobile_money",
    paymentMethodId: "momo_orange", // Correspond à payment_method_id dans votre curl
    description: "Paiement pour la commande CMD12345",
    customerEmail: "jean.dupont@example.com",
    customerPhone: "237690000000",
    customerName: "Jean Dupont",
    metadata: {
      order_id: "CMD12345",
      customer_name: "Jean Dupont"
    }
  };

  // Fonction pour créer un paiement directement avec votre structure curl
  const handleCreatePayment = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🧪 Test de paiement avec votre structure curl...');
      console.log('📤 Données envoyées:', paymentData);

      // Utiliser votre fonction makeRequest pour respecter votre charte graphique
      const response = await makeRequest('/api/payments', {
        method: 'POST',
        body: JSON.stringify(paymentData),
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('✅ Paiement créé avec succès:', response);
      setResult(response);

      // Si vous avez une URL de paiement, rediriger vers Neero
      if (response.paymentUrl) {
        window.open(response.paymentUrl, '_blank');
      }

    } catch (err) {
      console.error('❌ Erreur lors de la création du paiement:', err);
      setError(err.message || 'Erreur lors de la création du paiement');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour traiter le paiement en arrière-plan (recommandé)
  const handleProcessPaymentInBackground = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🔄 Traitement du paiement en arrière-plan...');

      const paymentProcessor = await integrateNeeroDirectly(
        paymentData,
        // Fonction de succès
        (paymentResult) => {
          console.log('✅ Paiement réussi:', paymentResult);
          setResult({ success: true, data: paymentResult });
          setLoading(false);
          
          // Afficher une notification de succès (selon votre mémoire)
          // toast.success('Paiement effectué avec succès !');
        },
        // Fonction d'erreur
        (error) => {
          console.error('❌ Erreur de paiement:', error);
          setError(error.message || 'Erreur lors du paiement');
          setLoading(false);
          
          // Afficher une notification d'erreur (selon votre mémoire)
          // toast.error(error.message || 'Erreur lors du paiement');
        },
        // Fonction de fermeture (optionnelle)
        () => {
          console.log('🚪 Processus de paiement fermé');
          setLoading(false);
        }
      );

      // Optionnel : arrêter le polling après un certain temps
      setTimeout(() => {
        if (paymentProcessor && paymentProcessor.stopPolling) {
          paymentProcessor.stopPolling();
          console.log('⏰ Polling arrêté après 5 minutes');
        }
      }, 5 * 60 * 1000); // 5 minutes

    } catch (err) {
      console.error('❌ Erreur lors du traitement du paiement:', err);
      setError(err.message || 'Erreur lors du traitement du paiement');
      setLoading(false);
    }
  };

  // Fonction pour tester directement l'API Neero (comme votre curl)
  const handleTestDirectNeero = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Simulation de votre requête curl exacte
      const curlData = {
        amount: 5000,
        currency: "XAF",
        payment_method_id: "momo_orange",
        metadata: {
          order_id: "CMD12345",
          customer_name: "Jean Dupont"
        },
        customer: {
          phone: "237690000000",
          email: "jean.dupont@example.com"
        }
      };

      console.log('🧪 Test direct avec votre requête curl...');
      console.log('📤 Structure exacte de votre curl:', curlData);

      // Utiliser makeRequest pour respecter votre architecture
      const response = await makeRequest('/api/payments', {
        method: 'POST',
        body: JSON.stringify({
          ...paymentData,
          // Mapping des données curl vers votre DTO
          paymentMethodId: curlData.payment_method_id,
          metadata: curlData.metadata,
          customerPhone: curlData.customer.phone,
          customerEmail: curlData.customer.email,
        }),
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('✅ Test curl réussi:', response);
      setResult(response);

    } catch (err) {
      console.error('❌ Erreur lors du test curl:', err);
      setError(err.message || 'Erreur lors du test curl');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">
        Test de votre requête curl Neero
      </h2>

      {/* Affichage de votre requête curl */}
      <div className="mb-6 p-4 bg-gray-100 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Votre requête curl :</h3>
        <pre className="bg-black text-green-400 p-3 rounded text-sm overflow-x-auto">
{`curl -X POST https://api.neero.io/transaction-intents/cash-in \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer sk_live_votre_cle_secrete_neero" \\
  -d '{
    "amount": 5000,
    "currency": "XAF",
    "payment_method_id": "momo_orange",
    "metadata": {
      "order_id": "CMD12345",
      "customer_name": "Jean Dupont"
    },
    "customer": {
      "phone": "237690000000",
      "email": "jean.dupont@example.com"
    }
  }'`}
        </pre>
      </div>

      {/* Boutons de test */}
      <div className="flex flex-wrap gap-4 mb-6">
        <button
          onClick={handleCreatePayment}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Création...' : 'Créer Paiement Simple'}
        </button>

        <button
          onClick={handleProcessPaymentInBackground}
          disabled={loading}
          className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Traitement...' : 'Traitement en Arrière-plan'}
        </button>

        <button
          onClick={handleTestDirectNeero}
          disabled={loading}
          className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Test...' : 'Test Direct Curl'}
        </button>
      </div>

      {/* Affichage des résultats */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          <h4 className="font-semibold mb-2">❌ Erreur :</h4>
          <p>{error}</p>
        </div>
      )}

      {result && (
        <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          <h4 className="font-semibold mb-2">✅ Résultat :</h4>
          <pre className="bg-white p-3 rounded text-sm overflow-x-auto">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      )}

      {/* Informations sur l'intégration */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">💡 Comment utiliser dans votre application :</h3>
        <ol className="list-decimal list-inside space-y-2 text-sm">
          <li>Votre requête curl est maintenant intégrée dans le service <code>NeeroHttpService</code></li>
          <li>L'URL de base a été mise à jour vers <code>https://api.neero.io</code></li>
          <li>Le <code>payment_method_id</code> est maintenant supporté dans le DTO</li>
          <li>La structure des métadonnées correspond à votre curl</li>
          <li>Utilisez <code>createDirectPayment</code> ou <code>integrateNeeroDirectly</code> côté frontend</li>
        </ol>
      </div>
    </div>
  );
};

export default NeeroPaymentExample;

