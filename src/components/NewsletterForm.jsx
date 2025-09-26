import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { newsletterService } from '../services/newsletterService';
import { toast } from 'react-toastify';

const NewsletterForm = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast.error('Veuillez saisir votre adresse email');
      return;
    }

    if (!validateEmail(email)) {
      toast.error('Veuillez saisir une adresse email valide');
      return;
    }

    setIsLoading(true);

    try {
      const response = await newsletterService.subscribe(email.trim());
      
      setIsSubscribed(true);
      setEmail('');
      
      toast.success(response.message || 'Inscription réussie ! Vous recevrez nos meilleures offres.');
      
      // Réinitialiser l'état après 5 secondes
      setTimeout(() => {
        setIsSubscribed(false);
      }, 5000);
      
    } catch (error) {
      console.error('Erreur lors de l\'inscription à la newsletter:', error);
      
      // Gérer spécifiquement l'erreur 409 (email déjà inscrit)
      if (error.response?.status === 409) {
        toast.info('Cette adresse email est déjà inscrite à notre newsletter !');
        setIsSubscribed(true);
        setEmail('');
        // Réinitialiser l'état après 5 secondes
        setTimeout(() => {
          setIsSubscribed(false);
        }, 5000);
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error('Une erreur est survenue lors de l\'inscription. Veuillez réessayer.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubscribed) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto text-center"
      >
        <div className="bg-green-50 border border-green-200 rounded-full p-6">
          <div className="text-green-600 text-lg font-medium mb-2">
            ✅ Inscription réussie !
          </div>
                     <p className="text-green-700">
             Vous recevrez désormais nos meilleures offres et promotions directement dans votre boîte de réception.
           </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.form 
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.2 }}
      className="flex flex-col sm:flex-row gap-4 max-w-2xl mx-auto"
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Votre adresse email"
        className="flex-1 px-6 py-4 rounded-full border-2 border-gray-200 focus:border-primary focus:outline-none transition-colors"
        disabled={isLoading}
      />
      <button 
        type="submit"
        disabled={isLoading || !email.trim()}
        className={`bg-gradient-brown hover:bg-gradient-brown-reverse text-white px-8 py-4 rounded-full font-medium transition-all duration-300 whitespace-nowrap ${
          isLoading || !email.trim() ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            Inscription...
          </div>
        ) : (
          'Je m\'inscris'
        )}
      </button>
    </motion.form>
  );
};

export default NewsletterForm;
