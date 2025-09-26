import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../services/authService';

const ResetPasswordForm = ({ email, setFormType, toggleModal, token }) => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    resetCode: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');

  // Pré-remplir le code de réinitialisation si un token est fourni
  useEffect(() => {
    if (token) {
      setFormData(prev => ({
        ...prev,
        resetCode: token
      }));
    }
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.resetCode.trim()) {
      setStatus('error');
      setMessage('Veuillez entrer le code de réinitialisation reçu par email.');
      return;
    }
    
    if (formData.newPassword !== formData.confirmNewPassword) {
      setStatus('error');
      setMessage('Les mots de passe ne correspondent pas.');
      return;
    }

    if (formData.newPassword.length < 6) {
      setStatus('error');
      setMessage('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const result = await resetPassword(
        formData.resetCode,
        formData.newPassword,
        formData.confirmNewPassword
      );
      
      if (result.success) {
        setStatus('success');
        setMessage(result.message);
        
        // Basculer vers le formulaire de connexion après 3 secondes
        setTimeout(() => {
          if (setFormType) {
            setFormType('login');
          } else {
            // Fallback : rediriger vers la page de connexion
            navigate('/login');
          }
        }, 3000);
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
      className="w-full max-w-md mx-auto"
    >

        {/* Messages de statut */}
        {status === 'success' && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-2 bg-green-50 border border-green-200 rounded-lg text-green-700 mb-4"
          >
            <CheckCircle size={14} />
            <span className="text-xs">{message}</span>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 p-2 bg-red-50 border border-red-200 rounded-lg text-red-700 mb-4"
          >
            <AlertCircle size={14} />
            <span className="text-xs">{message}</span>
          </motion.div>
        )}

        {/* Formulaire */}
        <motion.form onSubmit={handleSubmit} className="space-y-3">
          {/* Code de réinitialisation */}
          <motion.div
            variants={inputVariants}
            whileFocus="focus"
            whileBlur="blur"
          >
            <label className="block text-xs font-medium text-gray-700 mb-0.5">
              Code de réinitialisation *
            </label>
            <div className="relative">
              <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                name="resetCode"
                value={formData.resetCode}
                onChange={handleChange}
                className="w-full pl-7 pr-4 py-2.5 text-sm border-2 border-gray-200/50 rounded-xl focus:border-primary focus:outline-none transition-all duration-200 bg-white/50 backdrop-blur-sm"
                placeholder="Entrez le code reçu par email"
                required
                disabled={status === 'loading'}
              />
            </div>
          </motion.div>

          <motion.div
            variants={inputVariants}
            whileFocus="focus"
            whileBlur="blur"
          >
            <label className="block text-xs font-medium text-gray-700 mb-0.5">
              Nouveau mot de passe *
            </label>
          <div className="relative">
            <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                         <input
               type={showPassword ? 'text' : 'password'}
               name="newPassword"
               value={formData.newPassword}
               onChange={handleChange}
               className="w-full pl-7 pr-8 py-2.5 text-sm border-2 border-gray-200/50 rounded-xl focus:border-primary focus:outline-none transition-all duration-200 bg-white/50 backdrop-blur-sm"
               placeholder="Entrez votre nouveau mot de passe"
               required
               minLength={6}
               disabled={status === 'loading'}
             />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              disabled={status === 'loading'}
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          </motion.div>

          <motion.div
            variants={inputVariants}
            whileFocus="focus"
            whileBlur="blur"
          >
                      <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Confirmer le mot de passe *
          </label>
          <div className="relative">
            <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                         <input
               type={showConfirmPassword ? 'text' : 'password'}
               name="confirmNewPassword"
               value={formData.confirmNewPassword}
               onChange={handleChange}
               className="w-full pl-7 pr-8 py-2.5 text-sm border-2 border-gray-200/50 rounded-xl focus:border-primary focus:outline-none transition-all duration-200 bg-white/50 backdrop-blur-sm"
               placeholder="Confirmez votre nouveau mot de passe"
               required
               minLength={6}
               disabled={status === 'loading'}
             />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              disabled={status === 'loading'}
            >
              {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={16} />}
            </button>
          </div>
          </motion.div>

          {/* Bouton de soumission */}
          <motion.button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-gradient-to-r from-primary to-secondary text-white py-2.5 px-4 rounded-xl text-sm hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {status === 'loading' ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Réinitialisation en cours...
              </div>
            ) : (
              'Réinitialiser le mot de passe'
            )}
          </motion.button>
        </motion.form>

        {/* Lien de retour */}
        <div className="text-center mt-4">
          <motion.button
            onClick={() => {
              if (setFormType) {
                setFormType('login');
              } else {
                navigate('/login');
              }
            }}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm text-primary hover:text-secondary transition-colors mx-auto"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowLeft size={14} />
            Retour à la connexion
          </motion.button>
        </div>
    </motion.div>
  );
};

export default ResetPasswordForm;
