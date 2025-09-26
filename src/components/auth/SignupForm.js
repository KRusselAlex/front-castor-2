import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
// import { zodResolver } from "@hookform/resolvers";

import { useNavigate } from "react-router-dom";
import { registerUser } from "../../services/authService";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import { CustomPhoneInput } from "../ui/CustomPhoneInput.js";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Lock, 
  Eye, 
  EyeOff,
  Facebook,
  Google,
  Chrome
} from "lucide-react";

const signupSchema = z
  .object({
    first_name: z.string().min(2, "Le prénom est requis"),
    last_name: z.string().optional(),
    phone: z.string()
      .min(9, "Numéro de téléphone invalide")
      .regex(/^\+?[1-9]\d{8,14}$/, "Format attendu : numéro international valide"),
    email: z.string().email("Email invalide"),
    country: z.string().default("Cameroon"),
    city: z.string().optional(),
    address: z.string().optional(),
    password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

const SignupForm = ({ toggleModal, setFormType, onSignupSuccess }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isPhoneValid, setIsPhoneValid] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(signupSchema),
      defaultValues: {
    country: "Cameroon",
    phone: "+237",
  },
  });

  const handlePhoneChange = (value, country) => {
    setPhoneNumber(value);
    setValue("phone", value);
  };

  const handlePhoneValidation = (isValid, value) => {
    setIsPhoneValid(isValid);
    if (isValid) {
      setValue("phone", value);
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setGeneralError("");

    try {
      const { confirmPassword, ...userData } = data;
      
      // ⚠️ CORRECTION : Appeler l'API d'inscription
      const result = await registerUser(userData);
      
      if (result.success) {
        toast.success("Compte créé avec succès ! Vérifiez votre email pour le code de vérification.");
        
        // Passer l'email au composant parent
        if (onSignupSuccess) {
          onSignupSuccess(data.email);
        }
        
        // Basculer vers verifyEmail
        setFormType('verifyEmail');
      } else {
        setGeneralError(result.message);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Une erreur inattendue s'est produite";
      setGeneralError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputVariants = {
    focus: { scale: 1.02 },
    blur: { scale: 1 }
  };

  return (
    <motion.form 
      onSubmit={handleSubmit(onSubmit)} 
      className="space-y-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {generalError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-red-500 text-center bg-red-50 p-2 rounded-lg text-xs"
        >
          {generalError}
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Prénom *
          </label>
          <div className="relative">
            <User className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              {...register("first_name")}
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
          </div>
          {errors.first_name && (
            <p className="text-red-500 text-xs mt-0.5">{errors.first_name.message}</p>
          )}
        </motion.div>

        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Nom
          </label>
          <div className="relative">
            <User className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              {...register("last_name")}
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
          </div>
        </motion.div>

        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Téléphone *
          </label>
          <CustomPhoneInput
            value={phoneNumber}
            onChange={handlePhoneChange}
            name="phone"
            className="w-full"
          />
          {errors.phone && (
            <p className="text-red-500 text-xs mt-0.5">{errors.phone.message}</p>
          )}
        </motion.div>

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
              {...register("email")}
              type="email"
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
        </div>
          {errors.email && (
            <p className="text-red-500 text-xs mt-0.5">{errors.email.message}</p>
          )}
        </motion.div>

        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Pays *
          </label>
          <div className="relative">
            <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              {...register("country")}
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
        </div>
        </motion.div>

        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Ville
          </label>
          <div className="relative">
            <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              {...register("city")}
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
          </div>
        </motion.div>
        </div>

      <motion.div
        variants={inputVariants}
        whileFocus="focus"
        whileBlur="blur"
      >
        <label className="block text-xs font-medium text-gray-700 mb-0.5">
          Adresse
        </label>
        <div className="relative">
          <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                      <input
              {...register("address")}
              className="w-full pl-7 pr-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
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
              {...register("password")}
              type={showPassword ? "text" : "password"}
              className="w-full pl-7 pr-8 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
        </div>
          {errors.password && (
            <p className="text-red-500 text-xs mt-0.5">{errors.password.message}</p>
          )}
        </motion.div>

        <motion.div
          variants={inputVariants}
          whileFocus="focus"
          whileBlur="blur"
        >
          <label className="block text-xs font-medium text-gray-700 mb-0.5">
            Confirmation du mot de passe *
          </label>
          <div className="relative">
            <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
            <input
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              className="w-full pl-7 pr-8 py-2.5 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
      </div>
          {errors.confirmPassword && (
            <p className="text-red-500 text-xs mt-0.5">{errors.confirmPassword.message}</p>
          )}
        </motion.div>
      </div>

      <motion.button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-gradient-to-r from-primary to-secondary text-white py-2.5 px-4 rounded-lg text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {isSubmitting ? "Inscription..." : "S'inscrire"}
      </motion.button>

      <div className="relative my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-2 bg-white text-gray-500">Que souhaitez-vous?</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1">
        <motion.button
          type="button"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm text-primary hover:text-secondary transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setFormType('login')}
        >
          Vous avez déjà un compte ? Se connecter
        </motion.button>
        <motion.button
          type="button"
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 text-sm text-primary hover:text-secondary transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setFormType('verifyEmail')}
        >
          Vérifier mon email
        </motion.button>
      </div>


    </motion.form>
  );
};

export default SignupForm;
