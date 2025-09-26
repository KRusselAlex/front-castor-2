import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Loader2, Info } from 'lucide-react';

const CategoryModal = ({ 
  isOpen, 
  onClose, 
  type, 
  category, 
  onCreateCategory, 
  onUpdateCategory, 
  onDeleteCategory,
  error,
  isProcessing
}) => {
  // Initialiser avec des valeurs par défaut pour éviter les inputs non contrôlés
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    if (category && (type === 'edit' || type === 'delete')) {
      setFormData({
        id: category.id || category._id || '',
        name: category.name || '',
        description: category.description || ''
      });
    } else {
      // Pour la création, ne pas générer d'ID - il sera généré par MongoDB
      setFormData({
        name: '',
        description: ''
      });
    }
  }, [category, type]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value || '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (type === 'create') {
      onCreateCategory(formData);
    } else if (type === 'edit') {
      onUpdateCategory(formData);
    } else if (type === 'delete') {
      onDeleteCategory(formData.id);
    }
  };

  // Vérifier si la catégorie a des sous-catégories
  const hasSubcategories = category && category.subcategories && category.subcategories.length > 0;

  const modalTitle = {
    create: 'Créer une catégorie',
    edit: 'Modifier la catégorie',
    delete: 'Supprimer la catégorie'
  }[type] || 'Catégorie'; // Valeur par défaut

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
        <div className="flex justify-between items-center border-b px-6 py-4">
          <h3 className="text-lg font-medium">{modalTitle}</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500"
            disabled={isProcessing}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm flex items-start gap-2">
            <AlertTriangle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <div>{typeof error === 'string' ? error : "Une erreur est survenue lors de l'opération. Veuillez réessayer."}</div>
          </div>
        )}

        {type === 'delete' ? (
          <div className="p-6">
            {hasSubcategories ? (
              // Cas où la catégorie a des sous-catégories
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 mb-4 text-red-600 bg-red-50 p-4 rounded-md">
                  <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Impossible de supprimer cette catégorie</p>
                    <p className="text-sm mt-1">
                      Cette catégorie contient {category.subcategories.length} sous-catégorie(s).
                      Veuillez d'abord supprimer toutes les sous-catégories avant de supprimer la catégorie principale.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-100 text-gray-800 rounded-md mt-4 w-full"
                  onClick={onClose}
                >
                  Fermer
                </button>
              </div>
            ) : (
              // Cas normal de suppression
              <>
                <div className="flex items-center gap-3 mb-4 text-amber-600 bg-amber-50 p-3 rounded-md">
                  <AlertTriangle className="h-5 w-5" />
                  <p>Cette action est irréversible. La catégorie sera supprimée.</p>
                </div>
                <p className="mb-4">
                  Êtes-vous sûr de vouloir supprimer la catégorie <strong>{formData.name || 'sélectionnée'}</strong> ?
                </p>
                <div className="flex justify-end gap-3 mt-6">
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-100 text-gray-800 rounded-md"
                    onClick={onClose}
                    disabled={isProcessing}
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center gap-2"
                    onClick={() => onDeleteCategory(formData.id)}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Suppression...
                      </>
                    ) : (
                      'Supprimer'
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-4">
              {type === 'edit' && (
                <div>
                  <label htmlFor="id" className="block text-sm font-medium text-gray-700 mb-1">
                    ID
                  </label>
                  <input
                    type="text"
                    id="id"
                    name="id"
                    value={formData.id || ''}
                    disabled={true}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-gray-100"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    L'ID est généré automatiquement par MongoDB et ne peut pas être modifié.
                  </p>
                </div>
              )}

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Nom *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name || ''}
                  onChange={handleChange}
                  required
                  disabled={isProcessing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Nom de la catégorie"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description || ''}
                  onChange={handleChange}
                  rows={3}
                  required
                  disabled={isProcessing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Description de la catégorie"
                />
                <p className="text-xs text-gray-500 mt-1">
                  La description est requise pour les catégories principales.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                className="px-4 py-2 bg-gray-100 text-gray-800 rounded-md"
                onClick={onClose}
                disabled={isProcessing}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark flex items-center gap-2"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {type === 'create' ? 'Création...' : 'Mise à jour...'}
                  </>
                ) : (
                  type === 'create' ? 'Créer la catégorie' : 'Mettre à jour'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CategoryModal; 