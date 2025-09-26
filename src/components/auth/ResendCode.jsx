import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { resendVerificationCode } from "../../services/authService";
import { 
  Mail, 
  ArrowLeft,
  Send,
  CheckCircle
} from "lucide-react";

const resendCodeSchema = z.object({
  email: z.string().email("Adresse email invalide"),
});

const ResendCode = ({ email, isEmailDisabled = false, toggleModal, setFormType, onCodeSent }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [countdown, setCountdown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(resendCodeSchema),
    defaultValues: {
      email: email || ''
    }
  });

  // Mettre à jour l'email dans le formulaire si la prop change
  useEffect(() => {
    if (email) {
      setValue('email', email);
    }
  }, [email, setValue]);

  // Gestion du countdown
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setGeneralError("");
    setSuccessMessage("");

    try {
      // Utiliser l'email du formulaire
      const currentEmail = data.email;
      
      // Utiliser le service resendVerificationCode
      const result = await resendVerificationCode(currentEmail);

      if (result.success) {
        setSuccessMessage(result.message || "Code de vérification envoyé avec succès !");
        
        // Démarrer le countdown (60 secondes)
        setCountdown(60);
        
        if (onCodeSent) {
          onCodeSent(currentEmail);
        }
        
        // Rediriger vers VerifyEmail après 2 secondes
        setTimeout(() => {
          setFormType('verifyEmail');
        }, 2000);
      } else {
        setGeneralError(result.message);
        toast.error(result.message);
      }
    } catch (error) {
      const errorMessage = error.message || "Une erreur inattendue s'est produite";
      setGeneralError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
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
      className="space-y-4"
    >
      {generalError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-center bg-red-50 p-3 rounded-lg text-sm"
        >
          {generalError}
        </motion.div>
      )}

      {successMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-green-600 text-center bg-green-50 p-3 rounded-lg text-sm flex items-center justify-center gap-2"
        >
          <CheckCircle size={16} />
          <div className="text-center">
            <div>{successMessage}</div>
            <div className="text-xs text-green-500 mt-1">
              Redirection vers la vérification dans {countdown}s...
            </div>
          </div>
        </motion.div>
      )}

      <motion.form 
        onSubmit={handleSubmit(onSubmit)} 
        className="space-y-4"
      >
        {/* Email */}
        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Adresse email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              {...register("email")}
              type="email"
              disabled={isEmailDisabled}
              className={`w-full pl-10 pr-3 py-3 text-sm border-2 border-gray-200 rounded-lg transition-colors ${
                isEmailDisabled 
                  ? 'bg-gray-50 text-gray-600 cursor-not-allowed' 
                  : 'bg-white text-gray-900 focus:border-primary focus:outline-none'
              }`}
              placeholder="votre@email.com"
            />
          </div>
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </motion.div>

        <motion.button
          type="submit"
          disabled={isSubmitting || countdown > 0}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 px-4 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Envoi en cours...
            </>
          ) : countdown > 0 ? (
            <>
              <Send size={16} />
              Redirection dans {countdown}s
            </>
          ) : (
            <>
              <Send size={16} />
              Envoyer le code
            </>
          )}
        </motion.button>
      </motion.form>

      <div className="text-center space-y-2">
        <button
          type="button"
          className="text-sm text-primary hover:text-secondary transition-colors"
          onClick={() => setFormType('verifyEmail')}
        >
          Vous avez déjà le code ? Vérifier
        </button>
        
        <div className="flex items-center justify-center">
          <button
            type="button"
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            onClick={() => setFormType('signup')}
          >
            <ArrowLeft size={14} />
            Retour à l'inscription
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ResendCode;
