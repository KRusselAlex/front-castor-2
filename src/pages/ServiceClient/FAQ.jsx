import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Search, ShoppingCart, Truck, RotateCcw, CreditCard, ShieldCheck, HelpCircle } from 'lucide-react';

const FAQ = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('commandes');
  const [expandedQuestions, setExpandedQuestions] = useState([]);

  const categories = [
    { id: 'commandes', name: 'Commandes', icon: <ShoppingCart className="w-5 h-5" /> },
    { id: 'livraison', name: 'Livraison', icon: <Truck className="w-5 h-5" /> },
    { id: 'retours', name: 'Retours', icon: <RotateCcw className="w-5 h-5" /> },
    { id: 'paiement', name: 'Paiement', icon: <CreditCard className="w-5 h-5" /> },
  ];

  const faqData = {
    commandes: [
      {
        question: "Comment passer une commande sur Le Castor ?",
        answer: "Pour passer une commande, suivez ces étapes simples :\n1. Parcourez notre catalogue et ajoutez les articles souhaités à votre panier\n2. Cliquez sur l'icône du panier pour voir votre sélection\n3. Cliquez sur 'Commander' et suivez les étapes de paiement\n4. Confirmez votre commande"
      },
      {
        question: "Puis-je modifier ma commande ?",
        answer: "Vous pouvez modifier votre commande uniquement si elle n'a pas encore été validée par notre équipe. Contactez rapidement notre service client pour toute modification."
      },
      {
        question: "Comment suivre ma commande ?",
        answer: "Vous pouvez suivre votre commande en temps réel dans la section 'Suivi de commande' en utilisant votre numéro de commande ou en vous connectant à votre compte."
      }
    ],
    livraison: [
      {
        question: "Quels sont les délais de livraison ?",
        answer: "Les délais de livraison varient selon votre localisation :\n- Grandes villes : 2-3 jours ouvrés\n- Autres régions : 3-5 jours ouvrés\n- Livraison express : 24h (disponible dans certaines zones)"
      },
      {
        question: "La livraison est-elle gratuite ?",
        answer: "La livraison est gratuite pour toute commande supérieure à 25 000 FCFA. En dessous de ce montant, les frais de livraison sont calculés en fonction de votre localisation."
      },
      {
        question: "Quelles sont les zones de livraison ?",
        answer: "Nous livrons dans toutes les grandes villes du Cameroun et dans de nombreuses zones rurales. Vérifiez votre éligibilité lors du passage de votre commande."
      }
    ],
    retours: [
      {
        question: "Comment retourner un article ?",
        answer: "Pour retourner un article :\n1. Connectez-vous à votre compte\n2. Sélectionnez la commande concernée\n3. Choisissez les articles à retourner\n4. Imprimez l'étiquette de retour\n5. Déposez votre colis en point relais"
      },
      {
        question: "Quel est le délai de retour ?",
        answer: "Vous disposez de 30 jours à compter de la réception de votre commande pour retourner un article. L'article doit être dans son état d'origine avec toutes les étiquettes."
      },
      {
        question: "Comment obtenir un remboursement ?",
        answer: "Une fois votre retour reçu et validé, le remboursement est automatiquement effectué sur votre moyen de paiement initial sous 5-7 jours ouvrés."
      }
    ],
    paiement: [
      {
        question: "Quels sont les moyens de paiement acceptés ?",
        answer: "Nous acceptons les moyens de paiement suivants :\n- Cartes bancaires (Visa, Mastercard)\n- PayPal\n- Orange Money\n- Mobile Money (MTN, Moov, Wave)"
      },
      {
        question: "Les paiements sont-ils sécurisés ?",
        answer: "Oui, tous nos paiements sont sécurisés. Nous utilisons un système de cryptage SSL pour protéger vos données bancaires."
      },
      {
        question: "Puis-je payer en plusieurs fois ?",
        answer: "Le paiement en plusieurs fois n'est pas encore disponible, mais nous travaillons à mettre en place cette option prochainement."
      }
    ]
  };

  const toggleQuestion = (questionIndex) => {
    setExpandedQuestions(prev => {
      if (prev.includes(questionIndex)) {
        return prev.filter(i => i !== questionIndex);
      }
      return [...prev, questionIndex];
    });
  };

  const filteredQuestions = Object.entries(faqData).flatMap(([category, questions]) => 
    questions.filter(q => 
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    ).map(q => ({ ...q, category }))
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Foire aux questions
          </motion.h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Trouvez rapidement des réponses à vos questions les plus fréquentes
          </p>
        </div>

        {/* Search Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-2xl mx-auto mb-12"
        >
          <div className="relative">
            <input
              type="text"
              placeholder="Rechercher une question..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 pl-12 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
        </motion.div>

        {searchQuery ? (
          // Search Results
          <div className="max-w-3xl mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              Résultats de recherche
            </h2>
            <div className="space-y-4">
              {filteredQuestions.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-lg shadow-sm"
                >
                  <button
                    onClick={() => toggleQuestion(index)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between"
                  >
                    <span className="font-medium text-gray-900">{item.question}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-500 transition-transform ${
                        expandedQuestions.includes(index) ? 'transform rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {expandedQuestions.includes(index) && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-6 pb-4"
                      >
                        <p className="text-gray-600 whitespace-pre-line">{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          // Category View
          <div>
            {/* Category Tabs */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-lg ${
                    activeCategory === category.id
                      ? 'bg-primary text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {category.icon}
                  <span>{category.name}</span>
                </motion.button>
              ))}
            </div>

            {/* FAQ Questions */}
            <div className="max-w-3xl mx-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  {faqData[activeCategory].map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white rounded-lg shadow-sm"
                    >
                      <button
                        onClick={() => toggleQuestion(index)}
                        className="w-full text-left px-6 py-4 flex items-center justify-between"
                      >
                        <span className="font-medium text-gray-900">{item.question}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-gray-500 transition-transform ${
                            expandedQuestions.includes(index) ? 'transform rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence>
                        {expandedQuestions.includes(index) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-6 pb-4"
                          >
                            <p className="text-gray-600 whitespace-pre-line">{item.answer}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Contact Support */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 text-gray-600">
            <HelpCircle className="w-5 h-5" />
            <span>Vous ne trouvez pas la réponse à votre question ?</span>
          </div>
          <div className="mt-4">
            <button className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium">
              Contactez notre support
              <ChevronDown className="w-4 h-4 transform -rotate-90" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FAQ; 