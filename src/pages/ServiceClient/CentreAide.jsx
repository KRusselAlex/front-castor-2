import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, Phone, Mail, MessageCircle, Clock, ChevronRight } from 'lucide-react';

const CentreAide = () => {
  const helpTopics = [
    {
      icon: <HelpCircle className="w-6 h-6" />,
      title: "Questions fréquentes",
      description: "Trouvez rapidement des réponses à vos questions",
      link: "/faq"
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "Nous contacter",
      description: "Contactez notre équipe de support",
      link: "/contact"
    },
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email",
      description: "Envoyez-nous un email",
      link: "mailto:support@lecastor.com"
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: "Chat en direct",
      description: "Discutez avec un conseiller",
      link: "#"
    }
  ];

  const commonQuestions = [
    {
      question: "Comment suivre ma commande ?",
      answer: "Vous pouvez suivre votre commande en temps réel dans la section 'Suivi de commande' en utilisant votre numéro de commande."
    },
    {
      question: "Quels sont les délais de livraison ?",
      answer: "Les délais de livraison varient selon votre localisation. En général, comptez 2-3 jours ouvrés pour les grandes villes et 3-5 jours pour les autres régions."
    },
    {
      question: "Comment retourner un article ?",
      answer: "Vous avez 30 jours pour retourner un article. Rendez-vous dans la section 'Retours' pour générer une étiquette de retour gratuite."
    },
    {
      question: "Quels sont les modes de paiement acceptés ?",
      answer: "Nous acceptons les cartes bancaires, PayPal, Orange Money, et Mobile Money (MTN, Moov, Wave)."
    }
  ];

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
            Comment pouvons-nous vous aider ?
          </motion.h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Notre équipe de support est là pour vous aider. Trouvez rapidement des réponses à vos questions ou contactez-nous directement.
          </p>
        </div>

        {/* Help Topics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {helpTopics.map((topic, index) => (
            <motion.a
              key={index}
              href={topic.link}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="text-primary mb-4">{topic.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{topic.title}</h3>
              <p className="text-sm text-gray-600">{topic.description}</p>
            </motion.a>
          ))}
        </div>

        {/* Common Questions Section */}
        <div className="bg-white rounded-xl shadow-sm p-8 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Questions fréquentes</h2>
          <div className="space-y-6">
            {commonQuestions.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="border-b border-gray-100 pb-6 last:border-none last:pb-0"
              >
                <h3 className="font-medium text-gray-900 mb-2">{item.question}</h3>
                <p className="text-gray-600">{item.answer}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact Hours */}
        <div className="bg-primary/5 rounded-xl p-8">
          <div className="flex items-start gap-4">
            <Clock className="w-6 h-6 text-primary mt-1" />
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Heures d'ouverture du support</h3>
              <p className="text-gray-600 mb-4">
                Notre équipe est disponible pour vous aider :
              </p>
              <ul className="space-y-2 text-gray-600">
                <li>Lundi - Vendredi : 8h00 - 20h00</li>
                <li>Samedi : 9h00 - 18h00</li>
                <li>Dimanche : 10h00 - 16h00</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CentreAide; 