import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, Bell, CreditCard, Mail, CheckCircle, XCircle, Eye, EyeOff, AlertTriangle } from 'lucide-react';

import useAuthToken from '../../Hooks/useAuthToken';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, updateProfile, updatePassword } from '../../store/profileSlice';
import { logoutAsync } from '../../store/authSlice';
import { useEffect } from 'react';
import { toast } from 'react-toastify';

const Settings = () => {
  const dispatch = useDispatch();
  const { data: user, loading } = useSelector((state) => state.profile);
  const token = useAuthToken();
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    country: user?.country || '',
    address: user?.address || '',
    city: user?.city || '',
    username: user?.username || '',
    photo: user?.photo || '',
  });

  // Ajout pour la gestion du mot de passe
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // State pour l'upload de photo
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(user?.photo || '');

  // State pour la visibilité des mots de passe
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // State pour la modal de confirmation
  const [showPasswordConfirmModal, setShowPasswordConfirmModal] = useState(false);

  // Validation des champs du formulaire
  const isFormValid = () => {
    return formData.first_name.trim() !== '' && 
           formData.last_name.trim() !== '' && 
           formData.email.trim() !== '' && 
           formData.phone.trim() !== '';
  };

  // Validation des champs du mot de passe
  const isPasswordFormValid = () => {
    return passwordForm.currentPassword.trim() !== '' && 
           passwordForm.newPassword.trim() !== '' && 
           passwordForm.confirmPassword.trim() !== '' &&
           passwordForm.newPassword === passwordForm.confirmPassword;
  };

  useEffect(() => {
    // console.log('Token dans useEffect Settings:', token);
    if (token && !user && !loading) {
      dispatch(fetchProfile(token));
    }
  }, [dispatch, token, user, loading]);

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        country: user.country || '',
        address: user.address || '',
        city: user.city || '',
        username: user.username || '',
        photo: user.photo || '',
      });
      // Mettre à jour la prévisualisation avec la photo de l'utilisateur
      setPreviewUrl(user.photo || '');
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Seuls les fichiers image (JPG, PNG, GIF, WEBP) sont acceptés.');
        return;
      }
      if (file.size > 2 * 1024 * 1024) { // 2 Mo
        toast.error('La taille de la photo ne doit pas dépasser 2 Mo.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const imageUrl = reader.result;
        // Vérification des dimensions de l'image
        const img = new window.Image();
        img.onload = () => {
          if (img.width > 500 || img.height > 500) {
            toast.error('Les dimensions de la photo ne doivent pas dépasser 500x500 pixels.');
            return;
          }
          setSelectedFile(file);
          setPreviewUrl(imageUrl);
          setFormData(prev => ({ ...prev, photo: imageUrl }));
        };
        img.onerror = () => {
          toast.error("Impossible de lire l'image sélectionnée.");
        };
        img.src = imageUrl;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setFormData(prev => ({ ...prev, photo: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // console.log('[Settings] formData envoyé:', formData);
      const updateResult = await dispatch(updateProfile(formData)).unwrap();
      // console.log('[Settings] updateProfile result:', updateResult);
      toast.success('Profil mis à jour avec succès !');
      // Rafraîchir le profil après mise à jour
      const fetchResult = await dispatch(fetchProfile());
      // console.log('[Settings] fetchProfile result:', fetchResult);
    } catch (err) {
      // console.error('[Settings] updateProfile error:', err);
      toast.error('Erreur lors de la mise à jour du profil');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Les nouveaux mots de passe ne correspondent pas');
      return;
    }
    
    // Afficher la modal de confirmation
    setShowPasswordConfirmModal(true);
  };


  const handleConfirmPasswordChange = async () => {
    try {
      await dispatch(updatePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
        confirmNewPassword: passwordForm.confirmPassword,
      })).unwrap();
      
      toast.success('Mot de passe mis à jour avec succès ! Vous allez être déconnecté dans quelques secondes...');
      
      // Fermer la modal
      setShowPasswordConfirmModal(false);
      
      // Vider le formulaire
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      
      // Déconnecter l'utilisateur après 3 secondes
      setTimeout(() => {
        dispatch(logoutAsync());
      }, 3000);
      
    } catch (err) {
      let errorMsg = err?.message || err?.data?.message || 'Erreur lors de la mise à jour du mot de passe';
      // Traduction des messages connus
      if (errorMsg === 'Current password is incorrect') {
        errorMsg = 'Le mot de passe actuel est incorrect';
      } else if (errorMsg === 'New password and confirmation do not match') {
        errorMsg = 'Le nouveau mot de passe et la confirmation ne correspondent pas';
      } else if (errorMsg === 'User not found') {
        errorMsg = "Utilisateur non trouvé";
      }
      toast.error(errorMsg);
      setShowPasswordConfirmModal(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profil', icon: User },
    { id: 'security', label: 'Sécurité', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    // { id: 'payment', label: 'Paiement', icon: CreditCard }, // COMMENTÉ : Onglet de paiement désactivé
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] flex items-center justify-center text-white overflow-hidden">
                  {previewUrl ? (
                    <img 
                      src={previewUrl} 
                      alt="Photo de profil" 
                      className="w-full h-full object-cover"
                    />
                  ) : user?.first_name ? (
                    <span className="text-2xl font-bold">
                      {user.first_name[0]}{user.last_name[0]}
                    </span>
                  ) : (
                    <User className="w-12 h-12" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-lg hover:bg-secondary transition-colors cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Mail className="w-4 h-4" />
                </label>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold">Photo de profil</h3>
                <p className="text-gray-500 text-sm mb-2">JPG, GIF ou PNG. Max 2MB.</p>
                <div className="flex space-x-2">
                  <label className="px-3 py-1 bg-primary text-white text-sm rounded-lg hover:bg-secondary transition-colors cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    Modifier
                  </label>
                  {previewUrl && (
                    <button
                      onClick={handleRemovePhoto}
                      className="px-3 py-1 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Supprimer
                    </button>
                  )}
                </div>
              </div>
              {user && (
                <div className="flex-shrink-0">
                  <div className="space-y-2">
                    <span className={`flex items-center space-x-1 text-sm px-3 py-1 rounded-full ${
                      user.isVerified 
                        ? 'bg-green-100 text-green-700 border border-green-200' 
                        : 'bg-red-100 text-red-700 border border-red-200'
                    }`}>
                      {user.isVerified ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          <span>Compte vérifié</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>Compte non vérifié</span>
                        </>
                      )}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-600">Rôle :</span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 border border-blue-200 rounded-full text-sm font-medium">
                        {user.role}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre nom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre prénom"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="votre@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="+237 6XX XXX XXX"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pays</label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre pays"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ville</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre ville"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre adresse complète"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom d'utilisateur</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre nom d'utilisateur"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <motion.button
                  type="submit"
                  disabled={!isFormValid()}
                  whileHover={isFormValid() ? { scale: 1.02 } : {}}
                  whileTap={isFormValid() ? { scale: 0.98 } : {}}
                  className={`px-6 py-2 rounded-lg transition-colors ${
                    isFormValid() 
                      ? 'bg-primary text-white hover:bg-secondary' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Sauvegarder les modifications
                </motion.button>
              </div>
            </form>
          </div>
        );

      case 'security':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold mb-4">Changer le mot de passe</h3>
              <form className="space-y-4" onSubmit={handlePasswordSubmit}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mot de passe actuel
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword.current ? "text" : "password"}
                      name="currentPassword"
                      value={passwordForm.currentPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                      tabIndex={-1}
                    >
                      {showPassword.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nouveau mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword.new ? "text" : "password"}
                      name="newPassword"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                      tabIndex={-1}
                    >
                      {showPassword.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirmer le nouveau mot de passe
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword.confirm ? "text" : "password"}
                      name="confirmPassword"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                      onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                      tabIndex={-1}
                    >
                      {showPassword.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end">
                  <motion.button
                    type="submit"
                    disabled={!isPasswordFormValid()}
                    whileHover={isPasswordFormValid() ? { scale: 1.02 } : {}}
                    whileTap={isPasswordFormValid() ? { scale: 0.98 } : {}}
                    className={`px-6 py-2 rounded-lg transition-colors ${
                      isPasswordFormValid() 
                        ? 'bg-primary text-white hover:bg-secondary' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Mettre à jour le mot de passe
                  </motion.button>
                </div>
              </form>
            </div>

            {/* <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold mb-4">Authentification à deux facteurs</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Ajouter une couche de sécurité supplémentaire</p>
                  <p className="text-sm text-gray-500">
                    Nous vous enverrons un code de vérification par SMS
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition-colors"
                >
                  Activer
                </motion.button>
              </div>
            </div> */}
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold mb-4">Préférences de notification</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Notifications par email</p>
                    <p className="text-sm text-gray-500">Recevoir des mises à jour par email</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Notifications push</p>
                    <p className="text-sm text-gray-500">Recevoir des notifications sur votre mobile</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Notifications SMS</p>
                    <p className="text-sm text-gray-500">Recevoir des notifications par SMS</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        );

      // COMMENTÉ : Section de paiement désactivée
      /*
      case 'payment':
        return (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold mb-4">Méthodes de paiement</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <CreditCard className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Carte bancaire</p>
                      <p className="text-sm text-gray-500">Visa se terminant par 4242</p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="text-red-600 hover:text-red-700"
                  >
                    Supprimer
                  </motion.button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full px-6 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-primary hover:text-primary transition-colors flex items-center justify-center space-x-2"
                >
                  <CreditCard className="w-5 h-5" />
                  <span>Ajouter une nouvelle carte</span>
                </motion.button>
              </div>
            </div>
          </div>
        );
      */

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Paramètres du compte</h1>
            <p className="text-gray-500 mt-2">Gérez vos informations personnelles et vos préférences</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="border-b border-gray-200">
              <div className="flex overflow-x-auto">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'border-b-2 border-primary text-primary'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-6">{renderContent()}</div>
          </div>
        </div>
      </div>

      {/* Modal de confirmation pour le changement de mot de passe */}
      {showPasswordConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-yellow-100 p-2 rounded-full">
                <AlertTriangle className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Confirmation requise</h3>
                <p className="text-sm text-gray-500">Changement de mot de passe</p>
              </div>
            </div>
            
            <div className="mb-6">
              <p className="text-gray-700 mb-3">
                Êtes-vous sûr de vouloir changer votre mot de passe ?
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">
                      Attention important
                    </p>
                    <p className="text-sm text-yellow-700 mt-1">
                      Après le changement de mot de passe, vous serez automatiquement déconnecté et devrez vous reconnecter avec votre nouveau mot de passe.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-between space-x-3 w-full ">
              <button
                onClick={() => setShowPasswordConfirmModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                Annuler
              </button>
              <motion.button
                onClick={handleConfirmPasswordChange}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition-colors text-sm"
              >
                Confirmer le changement
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Settings; 