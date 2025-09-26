import React from 'react';
import { motion } from 'framer-motion';
import { Truck, RotateCcw, Clock, MapPin, CreditCard, ShieldCheck } from 'lucide-react';

const LivraisonRetours = () => {
  const deliveryOptions = [
    {
      icon: <Truck className="w-6 h-6" />,
      title: "Livraison Standard",
      delay: "2-3 jours ouvrés",
      price: "Gratuit dès 25 000 FCFA",
      details: "Livraison à domicile ou en point relais"
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Livraison Express",
      delay: "24h ouvrées",
      price: "3 000 FCFA",
      details: "Disponible uniquement dans certaines villes"
    }
  ];

  const returnSteps = [
    {
      title: "Initiez votre retour",
      description: "Connectez-vous à votre compte et sélectionnez les articles à retourner"
    },
    {
      title: "Emballez vos articles",
      description: "Utilisez l'emballage d'origine ou un emballage adapté"
    },
    {
      title: "Imprimez l'étiquette",
      description: "Collez l'étiquette de retour sur votre colis"
    },
    {
      title: "Déposez votre colis",
      description: "Déposez votre colis dans un point relais ou demandez un enlèvement"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Livraison & Retours
          </motion.h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Nous nous engageons à vous offrir la meilleure expérience de livraison possible et une politique de retour flexible.
          </p>
        </div>

        {/* Delivery Options */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">Options de livraison</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {deliveryOptions.map((option, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-6 rounded-xl shadow-sm"
              >
                <div className="text-primary mb-4">{option.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{option.title}</h3>
                <div className="space-y-2">
                  <p className="text-gray-600">{option.details}</p>
                  <p className="font-medium text-gray-900">Délai : {option.delay}</p>
                  <p className="text-primary font-medium">{option.price}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Return Policy */}
        <div className="bg-white rounded-xl shadow-sm p-8 mb-16">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <RotateCcw className="w-8 h-8 text-primary" />
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Politique de retour</h2>
                <p className="text-gray-600">Retours gratuits sous 30 jours</p>
              </div>
            </div>

            <div className="space-y-8">
              {/* Return Steps */}
              <div className="grid gap-6">
                {returnSteps.map((step, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 mb-1">{step.title}</h3>
                      <p className="text-gray-600">{step.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Additional Info */}
              <div className="bg-gray-50 rounded-lg p-6 mt-8">
                <h3 className="font-semibold text-gray-900 mb-4">Conditions de retour</h3>
                <ul className="space-y-2 text-gray-600">
                  <li>• Les articles doivent être dans leur état d'origine</li>
                  <li>• Les étiquettes et emballages d'origine doivent être intacts</li>
                  <li>• Les articles personnalisés ne sont pas retournables</li>
                  <li>• Le remboursement est effectué sous 5-7 jours ouvrés</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Delivery Coverage */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-6 rounded-xl shadow-sm"
          >
            <MapPin className="w-6 h-6 text-primary mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">Zone de livraison</h3>
            <p className="text-gray-600">Nous livrons dans toutes les grandes villes du Cameroun et dans certaines zones rurales.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-6 rounded-xl shadow-sm"
          >
            <CreditCard className="w-6 h-6 text-primary mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">Remboursement</h3>
            <p className="text-gray-600">Remboursement rapide sur votre moyen de paiement initial ou en avoir.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-6 rounded-xl shadow-sm"
          >
            <ShieldCheck className="w-6 h-6 text-primary mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">Garantie satisfaction</h3>
            <p className="text-gray-600">Nous nous engageons à vous satisfaire ou à vous rembourser.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LivraisonRetours; 