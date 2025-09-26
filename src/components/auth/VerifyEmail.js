import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { verifyEmail } from "../../services/authService";
import OTPInput from "../common/OTPInput";
import { 
  Mail, 
  ArrowLeft,
  CheckCircle
} from "lucide-react";

const VerifyEmail = ({ email, isEmailDisabled = true, toggleModal, setFormType, onVerificationSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [userEmail, setUserEmail] = useState(email);
  const [otpValue, setOtpValue] = useState("");

  // Mettre à jour l'email si la prop change
  useEffect(() => {
    setUserEmail(email);
  }, [email]);

  const onSubmit = async () => {
    if (otpValue.length !== 6) {
      setGeneralError("Veuillez entrer le code de vérification complet (6 caractères)");
      return;
    }

    setIsSubmitting(true);
    setGeneralError("");

    try {
      // Utiliser l'email actuel (depuis l'état local ou la prop)
      const currentEmail = isEmailDisabled ? email : userEmail;
      
      // Utiliser le service verifyEmail
      const result = await verifyEmail(currentEmail, otpValue);

      if (result.success) {
        toast.success(result.message || "Email vérifié avec succès !");
        if (onVerificationSuccess) {
          onVerificationSuccess();
        }
        // Ne pas fermer la modale, onVerificationSuccess va basculer vers le formulaire de connexion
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

      <motion.div 
        className="space-y-4"
      >
        {/* Email affiché en mode désactivé */}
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
              type="email"
              value={userEmail}
              disabled={isEmailDisabled}
              onChange={(e) => !isEmailDisabled && setUserEmail(e.target.value)}
              className={`w-full pl-10 pr-3 py-3 text-sm border-2 border-gray-200 rounded-lg transition-colors ${
                isEmailDisabled 
                  ? 'bg-gray-50 text-gray-600 cursor-not-allowed' 
                  : 'bg-white text-gray-900 focus:border-primary focus:outline-none'
              }`}
            />
          </div>
        </motion.div>

        {/* Input OTP de 6 caractères */}
        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Code de vérification (6 caractères alphanumériques)
          </label>
          <OTPInput
            length={6}
            value={otpValue}
            onChange={setOtpValue}
            onComplete={(code) => {
              setOtpValue(code);
              // Auto-submit quand le code est complet
              if (code.length === 6) {
                setTimeout(() => onSubmit(), 100);
              }
            }}
            error={!!generalError}
            className="mt-2"
          />
          {generalError && (
            <p className="text-red-500 text-xs mt-1">{generalError}</p>
          )}
        </motion.div>

        <motion.button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting || otpValue.length !== 6}
          className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 px-4 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isSubmitting ? "Vérification..." : "Vérifier le code"}
        </motion.button>
      </motion.div>

      <div className="text-center space-y-2">
        <button
          type="button"
          className="text-sm text-primary hover:text-secondary transition-colors"
          onClick={() => setFormType('resendCode')}
        >
          Vous n'avez pas reçu le code ? Renvoyer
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

export default VerifyEmail;
