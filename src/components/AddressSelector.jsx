import React, { useState, useEffect } from 'react';
import { MapPin, Edit, Trash, Star, StarOff } from 'lucide-react';
import { getUserAddresses, setDefaultAddress, deleteUserAddress } from '../services/userAddressService';
import { toast } from 'react-toastify';
import DeleteConfirmationModal from './DeleteConfirmationModal';

const AddressSelector = ({
  userId,
  onAddressSelect,
  selectedAddress,
  onNewAddress,
  showSavedAddresses = true
}) => {
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // ✅ États pour la modale de confirmation
  const [showDeleteModal, setDeleteModal] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (showSavedAddresses) {
      loadSavedAddresses();
    }
  }, [userId, showSavedAddresses]);

  const loadSavedAddresses = async () => {
    setLoading(true);
    try {
      const addresses = await getUserAddresses(userId);
      setSavedAddresses(addresses);
    } catch (error) {
      console.error('Erreur lors du chargement des adresses:', error);
      toast.error('Erreur lors du chargement des adresses');
    } finally {
      setLoading(false);
    }
  };

  const handleAddressSelect = (address) => {
    onAddressSelect(address);
  };

  const handleSetDefault = async (addressId) => {
    try {
      await setDefaultAddress(userId, addressId);
      await loadSavedAddresses(); // Recharger les adresses
    } catch (error) {
      console.error('Erreur lors de la définition de l\'adresse par défaut:', error);
    }
  };

  // ✅ Fonction pour ouvrir la modale de confirmation
  const handleDeleteClick = (address) => {
    setAddressToDelete(address);
    setDeleteModal(true);
  };

  // ✅ Fonction pour confirmer la suppression
  const handleConfirmDelete = async () => {
    if (!addressToDelete) return;
    
    setIsDeleting(true);
    try {
      await deleteUserAddress(userId, addressToDelete._id);
      await loadSavedAddresses(); // Recharger les adresses
      
      // Si l'adresse supprimée était sélectionnée, la désélectionner
      if (selectedAddress && selectedAddress._id === addressToDelete._id) {
        onAddressSelect(null);
      }
      
      setDeleteModal(false);
      setAddressToDelete(null);
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'adresse:', error);
      toast.error('Erreur lors de la suppression de l\'adresse');
    } finally {
      setIsDeleting(false);
    }
  };

  // ✅ Fonction pour fermer la modale
  const handleCloseDeleteModal = () => {
    setDeleteModal(false);
    setAddressToDelete(null);
  };

  const formatAddress = (address) => {
    const parts = [address.city];
    if (address.district) parts.push(address.district);
    if (address.country && address.country !== 'Cameroun') parts.push(address.country);
    return parts.join(', ');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Liste des adresses sauvegardées */}
      {savedAddresses.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Adresses sauvegardées</h4>
          {savedAddresses.map((address) => (
            <div
              key={address._id}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedAddress?._id === address._id
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => handleAddressSelect(address)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span className="font-medium text-gray-900">
                      {address.label || 'Adresse'}
                    </span>
                    {address.isDefault && (
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                        Défaut
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm">{formatAddress(address)}</p>
                  <p className="text-gray-500 text-sm mt-1">{address.phone}</p>
                  {address.emergencyContact && (
                    <p className="text-gray-500 text-sm">
                      Contact: {address.emergencyContact}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {!address.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(address._id)}
                      className="p-2 text-gray-400 hover:text-yellow-500 transition-colors"
                      title="Définir comme défaut"
                    >
                      <StarOff className="w-4 h-4" />
                    </button>
                  )}
                  {address.isDefault && (
                    <span className="p-2 text-yellow-500" title="Adresse par défaut">
                      <Star className="w-4 h-4" />
                    </span>
                  )}
                  
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(address)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Supprimer l'adresse"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bouton pour utiliser une nouvelle adresse */}
      {savedAddresses.length > 0 && (
        <button
          type="button"
          onClick={onNewAddress}
          className="w-full px-4 py-3 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          Utiliser une nouvelle adresse
        </button>
      )}

      {/* ✅ Modale de confirmation de suppression */}
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Supprimer l'adresse"
        message={`Êtes-vous sûr de vouloir supprimer l'adresse "${addressToDelete?.label || 'Adresse'}" ? Cette action est irréversible.`}
        confirmText="Supprimer l'adresse"
        cancelText="Annuler"
        isDeleting={isDeleting}
      />
    </div>
  );
};

export default AddressSelector;
