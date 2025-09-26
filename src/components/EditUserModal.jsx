import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { User, Mail, Phone, MapPin, Lock, UserCircle, Eye, EyeOff } from "lucide-react";
import { useDropzone } from 'react-dropzone';

const editUserSchema = z.object({
  username: z.string().min(2, "Le nom d'utilisateur doit avoir au moins 2 caractères").optional(),
  first_name: z.string().min(2, "Le prénom doit avoir au moins 2 caractères").optional(),
  last_name: z.string().optional(),
  phone: z.string()
    .min(9, "Numéro de téléphone invalide")
    .regex(/^\+?[1-9]\d{8,14}$/, "Format attendu : numéro international valide")
    .optional(),
  admin: z.boolean().optional(),
  password: z.string().optional(),
  email: z.string().email("Email invalide").optional(),
  isVerified: z.boolean().optional(),
  isDelete: z.boolean().optional(),
  photo: z.string().optional(),
  role: z.string().optional(),
  country: z.string().default("Cameroon"),
  city: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

const EditUserModal = ({ isOpen, onClose, onSubmit, user, isAdmin }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(user?.photo || '');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(editUserSchema),
    defaultValues: {
      username: user?.username || "",
      first_name: user?.first_name || "",
      last_name: user?.last_name || "",
      phone: user?.phone || "",
      admin: user?.admin ?? false,
      password: "",
      email: user?.email || "",
      isVerified: user?.isVerified ?? false,
      isDelete: user?.isDelete ?? false,
      photo: user?.photo || "",
      role: user?.role || (isAdmin ? "admin" : "custumer"),
      country: user?.country || "Cameroon",
      city: user?.city || "",
      address: user?.address || "",
      status: user?.status || "active",
    },
  });

  // Met à jour les valeurs si user change
  React.useEffect(() => {
    if (user) {
      setValue("username", user.username || "");
      setValue("first_name", user.first_name || "");
      setValue("last_name", user.last_name || "");
      setValue("phone", user.phone || "");
      setValue("admin", user.admin ?? false);
      setValue("password", "");
      setValue("email", user.email || "");
      setValue("isVerified", user.isVerified ?? false);
      setValue("isDelete", user.isDelete ?? false);
      setValue("photo", user.photo || "");
      setValue("role", user.role || (isAdmin ? "admin" : "custumer"));
      setValue("country", user.country || "Cameroon");
      setValue("city", user.city || "");
      setValue("address", user.address || "");
      setValue("status", user.status || "active");
    }
  }, [user, setValue, isAdmin]);

  const onDrop = React.useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      setValue('photo', file); // On stocke le fichier dans le champ photo
    }
  }, [setValue]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  });

  const onFormSubmit = async (data) => {
    setIsSubmitting(true);
    setGeneralError("");
    try {
      // Filtrer les champs vides ou undefined
      const filteredData = Object.fromEntries(
        Object.entries(data).filter(([_, value]) => 
          value !== undefined && value !== null && value !== ''
        )
      );
      
      await onSubmit(filteredData);
      onClose();
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Une erreur inattendue s'est produite";
      setGeneralError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 transition-opacity" onClick={onClose} />
      {/* Sheet latéral */}
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', duration: 0.5 }}
        className="relative ml-auto h-full w-full max-w-2xl bg-white shadow-2xl flex flex-col overflow-y-auto rounded-l-3xl"
        style={{ boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)' }}
      >
        {/* Header coloré */}
        <div className="flex items-center gap-3 px-8 py-2 bg-gradient-to-r from-primary to-orange-400 rounded-tl-3xl">
          <UserCircle className="w-7 h-7 text-white drop-shadow" />
          <h2 className="text-xl font-bold text-white tracking-wide flex-1">Éditer l'utilisateur</h2>
          <button onClick={onClose} className="text-white hover:text-orange-100 text-2xl font-bold ml-auto">×</button>
        </div>
        <div className="p-6 pt-2 flex-1 flex flex-col">
          {generalError && (
            <div className="text-red-500 text-center bg-red-50 p-2 rounded-lg text-xs mb-2">{generalError}</div>
          )}
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-2 flex-1 flex flex-col">
            {/* Section photo */}
            <div className="bg-orange-50 rounded-xl p-2 flex space-x-4 items-center mb-1 shadow-sm">
              <div className="">
                <label className="block text-xs font-medium text-gray-700 mb-2">Photo de profil</label>
                <div {...getRootProps()} className="border-2 border-dashed rounded-full p-2 text-center cursor-pointer hover:border-primary transition flex flex-col items-center w-28 h-28 justify-center bg-white shadow">
                  <input {...getInputProps()} />
                  {photoPreview ? (
                    <img src={photoPreview} alt="Aperçu" className="h-24 w-24 object-cover rounded-full mb-1" />
                  ) : (
                    <UserCircle className="h-20 w-20 text-orange-200" />
                  )}
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2">Cliquez ou glissez-déposez une photo<br/>Formats acceptés : JPG, PNG, GIF</div>
              {errors.photo && <p className="text-red-500 text-xs mt-0.5">{errors.photo.message}</p>}
            </div>
            {/* Section principale */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Informations principales</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Nom d'utilisateur *</label>
                  <input {...register("username")} className="w-full pl-3 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  {errors.username && <p className="text-red-500 text-xs mt-0.5">{errors.username.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Prénom *</label>
                  <div className="relative">
                    <User className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("first_name")} className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                  {errors.first_name && <p className="text-red-500 text-xs mt-0.5">{errors.first_name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Nom</label>
                  <div className="relative">
                    <User className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("last_name")} className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Téléphone *</label>
                  <div className="relative">
                    <Phone className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("phone")} placeholder="+237612345678" className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                  {errors.phone && <p className="text-red-500 text-xs mt-0.5">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("email")} type="email" className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                  {errors.email && <p className="text-red-500 text-xs mt-0.5">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Mot de passe (laisser vide pour ne pas changer)</label>
                  <div className="relative overflow-visible">
                    <Lock className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input
                      {...register("password")}
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      className="w-full pl-7 pr-10 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary focus:outline-none z-10"
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      style={{ background: 'none', border: 'none', padding: 0 }}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-0.5">{errors.password.message}</p>}
                </div>
              </div>
            </div>
            {/* Section complémentaire */}
            <div className="bg-gray-50 rounded-xl p-4 shadow-sm border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Informations complémentaires</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Pays</label>
                  <div className="relative">
                    <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("country")} className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Ville</label>
                  <div className="relative">
                    <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("city")} className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Adresse</label>
                  <div className="relative">
                    <MapPin className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                    <input {...register("address")} className="w-full pl-7 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-primary focus:outline-none transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Rôle</label>
                  <select {...register("role")}
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="Administrateur">Administrateur</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Service Client">Service Client</option>
                    <option value="Comptabilité">Comptabilité</option>
                    <option value="Client">Client</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-0.5">Statut</label>
                  <select {...register("status")}
                    className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary">
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                    <option value="suspended">Suspendu</option>
                  </select>
                </div>
                <div className="flex items-center mt-2">
                  <input type="checkbox" {...register("admin")}
                    className="mr-2 rounded border-gray-300 focus:ring-primary" id="admin-checkbox" />
                  <label htmlFor="admin-checkbox" className="text-xs font-medium text-gray-700">Admin</label>
                </div>
              </div>
            </div>
            <div className="flex justify-center gap-3 mt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 bg-white hover:bg-gray-50 shadow-sm transition"
              >
                Annuler
              </button>
              <motion.button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-gradient-to-r from-primary to-orange-400 text-white rounded-lg text-base font-semibold shadow-lg hover:from-orange-400 hover:to-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isSubmitting ? "Enregistrement..." : "Enregistrer"}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default EditUserModal; 