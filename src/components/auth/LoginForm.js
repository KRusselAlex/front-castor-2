import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser } from '../../store/authSlice';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Facebook, Chrome } from 'lucide-react';

const LoginForm = ({ toggleModal, setFormType }) => {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth || {});
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(loginUser({ ...formData, navigate })).unwrap();
      toggleModal();
      
      // Rediriger vers la page demandée si elle existe
      const redirectPath = localStorage.getItem('redirectAfterLogin');
      if (redirectPath && redirectPath !== '/') {
        // Nettoyer immédiatement pour déclencher la réinitialisation du message
        localStorage.removeItem('redirectAfterLogin');
        navigate(redirectPath);
      }
    } catch (error) {
      console.error('Erreur de connexion:', error);
    }
  };

  const inputVariants = {
    focus: { scale: 1.02 },
    blur: { scale: 1 }
  };

  return (
    <motion.form 
      onSubmit={handleSubmit} 
      className="space-y-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {status === 'loading' && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-gray-600 bg-gray-50 p-3 rounded-lg"
        >
          Connexion en cours...
        </motion.div>
      )}
      
      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-center bg-red-50 p-3 rounded-lg"
        >
          {error}
        </motion.div>
      )}

      <motion.div
        variants={inputVariants}
        whileFocus="focus"
        whileBlur="blur"
      >
        <label className="block text-xs font-medium text-gray-700 mb-0.5">
          Email *
        </label>
        <div className="relative">
          <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            placeholder="Entrez votre email"
            required
          />
        </div>
      </motion.div>

      <motion.div
        variants={inputVariants}
        whileFocus="focus"
        whileBlur="blur"
      >
        <label className="block text-xs font-medium text-gray-700 mb-0.5">
          Mot de passe *
        </label>
        <div className="relative">
          <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            className="w-full pl-7 pr-8 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            placeholder="Entrez votre mot de passe"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
      </motion.div>

      <div className="flex items-center justify-between">
        <label className="flex items-center gap-1.5 text-xs text-gray-600">
          <input
            type="checkbox"
            className="w-3 h-3 rounded border-gray-300 text-primary focus:ring-primary"
          />
          Se souvenir de moi
        </label>
        <button
          type="button"
          onClick={() => setFormType('forgot-password')}
          className="text-xs text-primary hover:text-secondary transition-colors"
        >
          Mot de passe oublié ?
        </button>
      </div>

      <motion.button
        type="submit"
        disabled={status === 'loading'}
                  className="w-full bg-gradient-to-r from-primary to-secondary text-white py-2.5 px-4 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {status === 'loading' ? 'Connexion...' : 'Se connecter'}
      </motion.button>

      <div className="relative my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-2 bg-white text-gray-500">Que souhaitez-vous?</span>
        </div>
      </div>

      {/* <div className="grid grid-cols-2 gap-2">
        <motion.button
          type="button"
          className="flex items-center justify-center gap-1.5 py-1.5 px-3 border-2 border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Chrome size={14} />
          <span>Google</span>
        </motion.button>
        <motion.button
          type="button"
          className="flex items-center justify-center gap-1.5 py-1.5 px-3 border-2 border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Facebook size={14} className="text-blue-600" />
          <span>Facebook</span>
        </motion.button>
      </div> */}

      <div className="grid grid-cols-2 gap-1">
        <motion.button
          type="button"
          className="flex items-center justify-center gap-1.5 py-1.5 px-3 text-sm text-primary hover:text-secondary transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setFormType('signup')}
          >
            Vous n'avez pas de compte ? S'inscrire
        </motion.button>
        <motion.button
          type="button"
          className="flex items-center justify-center gap-1.5 py-1.5 px-3 text-sm text-primary hover:text-secondary transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setFormType('resendCode')}
          >
            Vérifier mon compte
        </motion.button>
      </div>
    </motion.form>
  );
};

export default LoginForm;
