import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { clearError } from '../../store/authSlice';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import VerifyEmail from './VerifyEmail';
import ResendCode from './ResendCode';
import ForgotPasswordForm from './ForgotPasswordForm';
import ResetPasswordForm from './ResetPasswordForm';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, CheckCircle, ShoppingCart, User } from 'lucide-react';

const ModalAuth = ({ isModalOpen, toggleModal, context = 'default' }) => {
  const dispatch = useDispatch();
  const [formType, setFormType] = useState('login');
  const [userEmail, setUserEmail] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [cameFromSignup, setCameFromSignup] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  // Détecter le token de réinitialisation depuis localStorage
  useEffect(() => {
    if (isModalOpen) {
      const token = localStorage.getItem('resetPasswordToken');
      if (token) {
        setFormType('reset-password');
        setResetToken(token);
        // Nettoyer le token du localStorage
        localStorage.removeItem('resetPasswordToken');
      }
    }
  }, [isModalOpen]);

  // Réinitialiser l'email et les erreurs quand on change de formulaire
  useEffect(() => {
    if (formType === 'signup') {
      setUserEmail('');
      setCameFromSignup(false);
    }
    // Réinitialiser l'erreur du store Redux
    dispatch(clearError());
  }, [formType, dispatch]);

  // Réinitialiser le message contextuel après redirection
  useEffect(() => {
    if (!isModalOpen) {
      setFormType('login');
      // Nettoyer le message contextuel si la modale se ferme
      if (context === 'protected-route') {
        localStorage.removeItem('redirectAfterLogin');
      }
    }
  }, [isModalOpen, context]);

  // Réinitialiser le message contextuel quand la redirection est effectuée
  useEffect(() => {
    const checkRedirectStatus = () => {
      const redirectPath = localStorage.getItem('redirectAfterLogin');
      if (!redirectPath || redirectPath === '/') {
        // La redirection a été effectuée, réinitialiser le contexte
        if (context === 'protected-route') {
          // Forcer la mise à jour du composant pour effacer le message
          setFormType('login');
        }
      }
    };

    // Vérifier toutes les 100ms si la redirection a été effectuée
    const interval = setInterval(checkRedirectStatus, 100);
    
    return () => clearInterval(interval);
  }, [context]);

  if (!isMounted) return null;

  const renderForm = () => {
    switch (formType) {
      case 'login':
        return <LoginForm toggleModal={toggleModal} setFormType={setFormType} />;
      case 'signup':
        return (
          <SignupForm 
            toggleModal={toggleModal} 
            setFormType={setFormType}
            onSignupSuccess={(email) => {
              setUserEmail(email);
              setCameFromSignup(true);
            }}
          />
        );
      case 'verifyEmail':
        return (
          <VerifyEmail 
            email={userEmail}
            isEmailDisabled={cameFromSignup}
            toggleModal={toggleModal} 
            setFormType={setFormType}
            onVerificationSuccess={() => {
              setFormType('login');
            }}
          />
        );
      case 'resendCode':
        return (
          <ResendCode 
            toggleModal={toggleModal} 
            setFormType={setFormType}
            onCodeSent={(email) => {
              setUserEmail(email);
              setCameFromSignup(false);
            }}
          />
        );
      case 'forgot-password':
        return (
          <ForgotPasswordForm 
            setFormType={setFormType} 
            toggleModal={toggleModal}
            onEmailSent={(email) => {
              setResetEmail(email);
              setFormType('reset-password');
            }}
          />
        );
      case 'reset-password':
        return (
          <ResetPasswordForm 
            email={resetEmail}
            setFormType={setFormType} 
            toggleModal={toggleModal}
            token={resetToken}
          />
        );
      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (formType) {
      case 'login':
        return 'Connexion';
      case 'signup':
        return 'Inscription';
      case 'verifyEmail':
        return   <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4"
        >
          <CheckCircle className="w-8 h-8 text-green-600" />
        </motion.div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Vérification de l'email
        </h2>
       
      </div>;
      case 'resendCode':
        return <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4"
        >
          <RefreshCw className="w-8 h-8 text-blue-600" />
        </motion.div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Renvoyer le code de vérification
        </h2>
        
      </div>;
      case 'forgot-password':
        return 'Mot de passe oublié';
      case 'reset-password':
        return 'Réinitialiser le mot de passe';
      default:
        return '';
    }
  };




  const getSubtitle = () => {
    switch (formType) {
      case 'login':
        return 'Connectez-vous pour accéder à votre compte';
      case 'signup':
        return 'Créez votre compte pour commencer';
      case 'verifyEmail':
        return  <p className="text-sm text-gray-600">
        Nous avons envoyé un code de vérification à votre email
      </p>;
      case 'resendCode':
        return <p className="text-sm text-gray-600">
        Entrez votre email pour recevoir un nouveau code
      </p>;
      case 'forgot-password':
        return 'Entrez votre adresse email pour réinitialiser votre mot de passe';
      case 'reset-password':
        return 'Entrez votre nouveau mot de passe';
      default:
        return '';
    }
  };
  
  const modalWidthClass = formType === 'login' || formType === 'forgot-password' ? 'w-[400px]' : 'w-[550px]';

  // Message contextuel selon l'origine du modal
  const getContextMessage = () => {
    if (context === 'cart') {
      return (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
              <ShoppingCart className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Produit en attente
            </span>
          </div>
          <p className="text-gray-600 text-sm">
            Connectez-vous pour ajouter ce produit à votre panier et continuer vos achats
          </p>
        </motion.div>
      );
    }
    
    if (context === 'protected-route') {
      const redirectPath = localStorage.getItem('redirectAfterLogin');
      let pageName = 'cette page';
      
      if (redirectPath === '/cart') pageName = 'votre panier';
      else if (redirectPath === '/commandes') pageName = 'vos commandes';
      else if (redirectPath === '/checkout') pageName = 'le checkout';
      else if (redirectPath === '/parametres') pageName = 'vos paramètres';
      
      return (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20"
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Accès restreint
            </span>
          </div>
          <p className="text-gray-700 text-sm">
            Connectez-vous pour accéder à {pageName}
          </p>
        </motion.div>
      );
    }
    
    return null;
  };

  return (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-[9999]"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className={`bg-white rounded-2xl shadow-2xl p-8 ${modalWidthClass} mx-auto relative overflow-hidden`}
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-50" />
            
            {/* Close Button */}
            <button
              type="button"
              onClick={toggleModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X size={24} />
            </button>

            {/* Header */}
            <div className="relative mb-8">
              <h1 className="text-3xl font-bold text-center bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                {getTitle()}
              </h1>
              <div className="text-center text-gray-500 mt-2">
                {getSubtitle()}
              </div>
            </div>

            {/* Message contextuel pour le panier */}
            {getContextMessage()}

            {/* Form */}
            <div className="relative">
              {renderForm()}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ModalAuth;
