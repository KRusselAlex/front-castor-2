import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';
import { forgotPassword } from '../../services/authService';

const ForgotPasswordForm = ({ setFormType, toggleModal, onEmailSent }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    try {
      const result = await forgotPassword(email);
      
      if (result.success) {
        setStatus('success');
        setMessage(result.message);
        
        // Basculer vers le formulaire de réinitialisation après 2 secondes
        setTimeout(() => {
          if (onEmailSent) {
            onEmailSent(email); // Passer l'email au composant parent
          }
          setFormType('reset-password'); // Basculer vers le formulaire de réinitialisation
        }, 2000);
      } else {
        setStatus('error');
        setMessage(result.message);
      }
    } catch (error) {
      setStatus('error');
      setMessage('Erreur de connexion. Veuillez vérifier votre connexion internet.');
    }
  };

  const inputVariants = {
    focus: { scale: 1.02 },
    blur: { scale: 1 }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-3"
    >
      {/* Formulaire */}
      <motion.form 
        onSubmit={handleSubmit} 
        className="space-y-4"
      >
        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Adresse email *
          </label>
          <div className="relative">
            <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
              placeholder="Entrez votre adresse email"
              required
              disabled={status === 'loading'}
            />
          </div>
        </motion.div>

        {/* Messages de statut */}
        {status === 'success' && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-2 bg-green-50 border border-green-200 rounded-lg text-green-700"
          >
            <CheckCircle size={14} />
            <div className="text-xs">
              <div>{message}</div>
              <div className="text-green-600 mt-1">Basculement vers le formulaire de réinitialisation...</div>
            </div>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-2 bg-red-50 border border-red-200 rounded-lg text-red-700"
          >
            <AlertCircle size={14} />
            <span className="text-xs">{message}</span>
          </motion.div>
        )}

        {/* Bouton de soumission */}
        <motion.button
          type="submit"
          disabled={status === 'loading'}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white py-2.5 px-4 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {status === 'loading' ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Envoi en cours...
            </div>
          ) : (
            'Envoyer le lien de réinitialisation'
          )}
        </motion.button>
      </motion.form>

              {/* Séparateur */}
        <div className="relative my-3">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 bg-white text-gray-500">Que souhaitez-vous?</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="grid grid-cols-2 gap-1">
          <motion.button
            type="button"
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm text-primary hover:text-secondary transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setFormType('login')}
          >
            <ArrowLeft size={14} />
            Retour connexion
          </motion.button>
          
          <motion.button
            type="button"
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm text-primary hover:text-secondary transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setFormType('signup')}
          >
            Créer compte
          </motion.button>
        </div>
    </motion.div>
  );
};

export default ForgotPasswordForm;
