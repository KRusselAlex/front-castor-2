import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Truck, CheckCircle, AlertCircle, Search } from 'lucide-react';

const SuiviCommande = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [orderStatus, setOrderStatus] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simuler une recherche de commande
    // Dans un cas réel, ceci serait une requête API
    setOrderStatus({
      status: 'en-transit',
      date: '2024-03-15',
      estimatedDelivery: '2024-03-18',
      steps: [
        {
          title: 'Commande confirmée',
          description: 'Votre commande a été confirmée et est en cours de traitement',
          date: '2024-03-13',
          completed: true
        },
        {
          title: 'En préparation',
          description: 'Votre commande est en cours de préparation dans notre entrepôt',
          date: '2024-03-14',
          completed: true
        },
        {
          title: 'En transit',
          description: 'Votre commande est en cours de livraison',
          date: '2024-03-15',
          completed: true
        },
        {
          title: 'Livré',
          description: 'Votre commande a été livrée',
          date: '2024-03-18',
          completed: false
        }
      ]
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Suivi de commande
          </motion.h1>
          <p className="text-gray-600">
            Entrez votre numéro de commande pour suivre son statut en temps réel
          </p>
        </div>

        {/* Search Form */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm p-6 mb-8"
        >
          <form onSubmit={handleSubmit} className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Entrez votre numéro de commande"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              <span>Rechercher</span>
            </button>
          </form>
        </motion.div>

        {/* Order Status */}
        {orderStatus && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white rounded-xl shadow-sm p-6"
          >
            {/* Status Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Statut de la commande</h2>
                <p className="text-gray-600">Numéro de commande: #{orderNumber}</p>
              </div>
              <div className="text-right">
                <div className="text-primary font-medium">Date de livraison estimée</div>
                <div className="text-gray-900">{orderStatus.estimatedDelivery}</div>
              </div>
            </div>

            {/* Progress Steps */}
            <div className="relative">
              {orderStatus.steps.map((step, index) => (
                <div key={index} className="flex items-start mb-8 last:mb-0">
                  <div className="relative">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      step.completed ? 'bg-primary text-white' : 'bg-gray-200'
                    }`}>
                      {step.completed ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        <div className="w-3 h-3 rounded-full bg-gray-400" />
                      )}
                    </div>
                    {index < orderStatus.steps.length - 1 && (
                      <div className={`absolute top-8 left-4 w-0.5 h-12 ${
                        step.completed ? 'bg-primary' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="font-medium text-gray-900">{step.title}</h3>
                    <p className="text-gray-600 text-sm">{step.description}</p>
                    <div className="text-sm text-gray-500 mt-1">{step.date}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact Support */}
            <div className="mt-8 pt-8 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <AlertCircle className="w-5 h-5" />
                  <span>Un problème avec votre commande ?</span>
                </div>
                <button className="text-primary hover:text-primary/80 font-medium">
                  Contacter le support
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SuiviCommande; 