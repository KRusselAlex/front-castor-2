import React, { useRef, useEffect } from 'react';
import { X, Mail, Phone, MapPin, Shield, User, CheckCircle, XCircle } from 'lucide-react';

const UserDetailsModal = ({ user, onClose }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  if (!user) return null;

  const getStatusColor = (active) => {
    return active ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600";
  };

  const getStatusIcon = (active) => {
    return active ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />;
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-600";
      case "custumer":
        return "bg-blue-100 text-blue-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div ref={modalRef} className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Détails de l'utilisateur</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Informations personnelles */}
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] flex items-center justify-center text-white text-2xl font-medium">
              {user.first_name[0]}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                {user.first_name} {user.last_name}
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`px-2 py-1 rounded-full text-xs ${getRoleColor(user.role)}`}>
                  {user.role}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(user.active)}`}>
                  {getStatusIcon(user.active)}
                  {user.active ? 'Actif' : 'Inactif'}
                </span>
              </div>
            </div>
          </div>

          {/* Informations de contact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Mail className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700">{user.email || 'Non renseigné'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="w-5 h-5 text-gray-500" />
              <span className="text-gray-700">{user.phone || 'Non renseigné'}</span>
            </div>
          </div>

          {/* Adresse */}
          <div className="flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-gray-500" />
            <span className="text-gray-700">
              {user.address ? `${user.address}, ` : ''}
              {user.city ? `${user.city}, ` : ''}
              {user.country || 'Non renseigné'}
            </span>
          </div>

          {/* Informations supplémentaires */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-1">Date d'inscription</h4>
              <p className="text-gray-900">
                {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-1">Dernière mise à jour</h4>
              <p className="text-gray-900">
                {new Date(user.updatedAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Liste des entreprises */}
          {user.businesses && user.businesses.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">Entreprises</h4>
              <div className="space-y-2">
                {user.businesses.map((business, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-900">{business.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Liste des bénéficiaires */}
          {user.beneficiaries && user.beneficiaries.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-500 mb-2">Bénéficiaires</h4>
              <div className="space-y-2">
                {user.beneficiaries.map((beneficiary, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-900">{beneficiary.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDetailsModal; 