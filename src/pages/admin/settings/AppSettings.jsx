import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { appSettingsService } from '../../../services/appSettingsService';
import SaveConfirmationModal from '../../../components/SaveConfirmationModal';
import { CustomPhoneInput } from '../../../components/ui/CustomPhoneInput';

const AppSettings = () => {
  const [appSettings, setAppSettings] = useState({
    company: {
      name: "LE CASTOR",
      description: "LE CASTOR est votre destination shopping en ligne de confiance, offrant une sélection premium de produits à des prix compétitifs."
    },
    contact: {
      address: "Yaoundé, Cameroun",
      postalCode: "BP: XXXXX",
      phone: "+237 XXX XXX XXX",
      email: "contact@lecastor.com"
    },
    social: {
      facebook: "#",
      instagram: "#",
      twitter: "#",
      tiktok: "#",
      linkedin: "#",
      youtube: "#"
    }
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Charger les paramètres au montage du composant
  useEffect(() => {
    loadAppSettings();
  }, []);

  const loadAppSettings = async () => {
    try {
      setLoading(true);
      const settings = await appSettingsService.getAppSettings();
      setAppSettings(settings);
    } catch (err) {
      console.error('Erreur de chargement:', err);
      // Le service gère déjà l'affichage des erreurs via toast
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (section, field, value) => {
    setAppSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handlePhoneChange = (value) => {
    // S'assurer que le numéro a le format international avec +
    const formattedPhone = value.startsWith('+') ? value : `+${value}`;
    handleInputChange('contact', 'phone', formattedPhone);
  };

  const handleSaveClick = () => {
    setShowConfirmModal(true);
  };

  const handleConfirmSave = async () => {
    try {
      setSaving(true);
      setShowConfirmModal(false);
      await appSettingsService.updateAppSettings(appSettings);
      // Le service gère déjà l'affichage du succès via toast
    } catch (err) {
      console.error('Erreur de sauvegarde:', err);
      // Le service gère déjà l'affichage des erreurs via toast
    } finally {
      setSaving(false);
    }
  };

  const handleCloseModal = () => {
    setShowConfirmModal(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg text-gray-600">Chargement des paramètres...</div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Paramètres de l'application</h1>
          <button 
            onClick={handleSaveClick}
            disabled={saving}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              saving 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-[#8B4513] hover:bg-[#6B3410]'
            } text-white`}
          >
            <Save className="w-4 h-4" />
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="space-y-8">
            
            <div>
              <h4 className="text-md font-medium text-gray-800 mb-3">Informations de l'entreprise</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                  <input
                    type="text"
                    value={appSettings.company.name}
                    onChange={(e) => handleInputChange('company', 'name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={appSettings.company.description}
                    onChange={(e) => handleInputChange('company', 'description', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-md font-medium text-gray-800 mb-3">Contact</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                  <input
                    type="text"
                    value={appSettings.contact.address}
                    onChange={(e) => handleInputChange('contact', 'address', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                  <CustomPhoneInput
                    value={appSettings.contact.phone}
                    onChange={handlePhoneChange}
                    country="cm"
                    enableCountryCode={true}
                    countryCodeEditable={false}
                    autoFormat={true}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={appSettings.contact.email}
                    onChange={(e) => handleInputChange('contact', 'email', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-md font-medium text-gray-800 mb-3">Réseaux sociaux</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Facebook</label>
                  <input
                    type="url"
                    value={appSettings.social.facebook}
                    onChange={(e) => handleInputChange('social', 'facebook', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Instagram</label>
                  <input
                    type="url"
                    value={appSettings.social.instagram}
                    onChange={(e) => handleInputChange('social', 'instagram', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Twitter</label>
                  <input
                    type="url"
                    value={appSettings.social.twitter}
                    onChange={(e) => handleInputChange('social', 'twitter', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">TikTok</label>
                  <input
                    type="url"
                    value={appSettings.social.tiktok}
                    onChange={(e) => handleInputChange('social', 'tiktok', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modale de confirmation */}
      <SaveConfirmationModal
        isOpen={showConfirmModal}
        onClose={handleCloseModal}
        onConfirm={handleConfirmSave}
        title="Confirmer la sauvegarde"
        message="Êtes-vous sûr de vouloir sauvegarder ces modifications ?"
        confirmText="Sauvegarder"
        cancelText="Annuler"
        isSaving={saving}
      />
    </>
  );
};

export default AppSettings;
