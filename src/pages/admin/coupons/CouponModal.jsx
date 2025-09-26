import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Percent, DollarSign } from 'lucide-react';

const CouponModal = ({ isOpen, onClose, coupon = null, onSave }) => {
  const [formData, setFormData] = useState({
    code: '',
    discount: '',
    type: 'Pourcentage',
    minPurchase: '',
    maxDiscount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    status: 'Actif',
    description: ''
  });

  useEffect(() => {
    if (coupon) {
      setFormData({
        code: coupon.code || '',
        discount: coupon.discount || '',
        type: coupon.type || 'Pourcentage',
        minPurchase: coupon.minPurchase || '',
        maxDiscount: coupon.maxDiscount || '',
        startDate: coupon.startDate || '',
        endDate: coupon.endDate || '',
        usageLimit: coupon.usageLimit || '',
        status: coupon.status || 'Actif',
        description: coupon.description || ''
      });
    } else {
      setFormData({
        code: '',
        discount: '',
        type: 'Pourcentage',
        minPurchase: '',
        maxDiscount: '',
        startDate: '',
        endDate: '',
        usageLimit: '',
        status: 'Actif',
        description: ''
      });
    }
  }, [coupon]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Préparer les données avec le symbole % automatique pour les pourcentages
    let discountValue = formData.discount;
    if (formData.type === 'Pourcentage' && discountValue && !discountValue.includes('%')) {
      discountValue = `${discountValue}%`;
    }
    
    const dataToSave = {
      ...formData,
      discount: discountValue,
      id: coupon?._id || coupon?.id,
      usageLimit: formData.usageLimit === 'Illimité' ? 'Illimité' : parseInt(formData.usageLimit) || 0
    };
    
    console.log('Données à sauvegarder:', dataToSave); // Debug
    onSave(dataToSave);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Gestion spéciale pour le changement de type de réduction
    if (name === 'type') {
      // Nettoyer le champ discount lors du changement de type
      setFormData(prev => ({
        ...prev,
        [name]: value,
        discount: '' // Réinitialiser le champ discount
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose}></div>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
      >
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-800">
              {coupon ? 'Modifier le coupon' : 'Nouveau coupon'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Code du coupon *
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="ex: SUMMER2024"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de réduction *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              >
                <option value="Pourcentage">Pourcentage</option>
                <option value="Montant fixe">Montant fixe</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Réduction *
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  {formData.type === 'Pourcentage' ? <Percent className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                </div>
                <input
                  type="text"
                  name="discount"
                  value={formData.discount}
                  onChange={(e) => {
                    let value = e.target.value;
                    // Si c'est un pourcentage, retirer le % pour l'édition
                    if (formData.type === 'Pourcentage' && value.endsWith('%')) {
                      value = value.slice(0, -1);
                    }
                    setFormData(prev => ({
                      ...prev,
                      discount: value
                    }));
                  }}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder={formData.type === 'Pourcentage' ? '20' : '10,000 XAF'}
                  required
                />
                {/* Affichage du symbole % en temps réel pour les pourcentages */}
                {formData.type === 'Pourcentage' && formData.discount && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                    %
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Achat minimum *
              </label>
              <input
                type="text"
                name="minPurchase"
                value={formData.minPurchase}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="50,000 XAF"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Réduction maximale *
              </label>
              <input
                type="text"
                name="maxDiscount"
                value={formData.maxDiscount}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="100,000 XAF"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Limite d'utilisation
              </label>
              <input
                type="text"
                name="usageLimit"
                value={formData.usageLimit}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="1000 ou Illimité"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de début *
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date de fin *
              </label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statut *
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            >
              <option value="Actif">Actif</option>
              <option value="À venir">À venir</option>
              <option value="Expiré">Expiré</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Description du coupon..."
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {coupon ? 'Mettre à jour' : 'Créer'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CouponModal;
