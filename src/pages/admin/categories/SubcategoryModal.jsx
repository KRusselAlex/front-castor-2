import React, { useState, useEffect } from 'react';
import { X, AlertTriangle, Loader2, FolderPlus } from 'lucide-react';

const SubcategoryModal = ({ 
  isOpen, 
  onClose, 
  type, 
  category, 
  parentId,
  parentCategory,
  onCreateSubcategory, 
  onUpdateSubcategory, 
  onDeleteSubcategory,
  error,
  isProcessing
}) => {

  // État du formulaire sans le parentId (celui-ci est passé en prop)
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });

  useEffect(() => {
    // Réinitialiser le formulaire selon le type d'opération et les données existantes
    if (category && (type === 'edit' || type === 'delete')) {
      setFormData({
        name: category.name || '',
        description: category.description || ''
      });
    } else {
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
    
    // Vérification du parentId (essentiel pour l'API de sous-catégories)
    if (!parentId) {
      console.error("Erreur: parentId est undefined lors de la soumission du formulaire");
      alert("Erreur: Impossible de créer une sous-catégorie sans catégorie parente");
      return;
    }

    console.log("Soumission du formulaire avec parentId:", parentId);
    console.log("Données du formulaire:", formData);
    
    if (type === 'create') {
      // Pour créer une sous-catégorie selon la documentation:
      // POST /api/categories/:parentId/subcategories
      const subcategoryData = {
        name: formData.name,
        // Description optionnelle pour les sous-catégories
        ...(formData.description && { description: formData.description }),
        // Le parentId est nécessaire pour construire l'URL de l'API
        parentId: parentId
      };
      
      console.log("Préparation des données pour création de sous-catégorie:", subcategoryData);
      console.log("IMPORTANT: parentId utilisé pour l'URL:", parentId);
      
      // Vérification finale avant envoi
      if (!subcategoryData.name || !subcategoryData.parentId) {
        console.error("Données incomplètes:", subcategoryData);
        alert("Impossible de créer la sous-catégorie: données incomplètes");
        return;
      }
      
      onCreateSubcategory(subcategoryData);
    } else if (type === 'edit') {
      // Pour l'édition, utiliser l'endpoint: PUT /api/categories/:parentId/subcategories/:categoryId
      const dataToUpdate = {
        ...formData,
        _id: category._id, // ID de la sous-catégorie à mettre à jour
        parentId: parentId // ID du parent pour l'URL
      };
      console.log("Mise à jour de sous-catégorie, parentId utilisé pour l'URL:", parentId);
      onUpdateSubcategory(dataToUpdate);
    } else if (type === 'delete') {
      // Pour la suppression, utiliser l'endpoint: DELETE /api/categories/:parentId/subcategories/:categoryId
      console.log("Suppression de sous-catégorie:", category._id, "de parent:", parentId);
      onDeleteSubcategory(category._id, parentId);
    }
    
    // Fermer la modal après soumission
    onClose();
  };

  const modalTitle = {
    create: 'Créer une sous-catégorie',
    edit: 'Modifier la sous-catégorie',
    delete: 'Supprimer la sous-catégorie'
  }[type] || 'Sous-catégorie'; // Valeur par défaut

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* En-tête avec couleur primaire pour les sous-catégories */}
        <div className="flex justify-between items-center border-b px-6 py-4 bg-primary/10">
          <h3 className="text-lg font-medium text-primary">{modalTitle}</h3>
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
            <div className="flex items-center gap-3 mb-4 text-amber-600 bg-amber-50 p-3 rounded-md">
              <AlertTriangle className="h-5 w-5" />
              <p>Cette action est irréversible. La sous-catégorie sera supprimée.</p>
            </div>
            <p className="mb-4">
              Êtes-vous sûr de vouloir supprimer la sous-catégorie <strong>{formData.name || 'sélectionnée'}</strong> ?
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
                onClick={() => handleSubmit(new Event('click'))}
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
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6">
            {/* Informations de la catégorie parente */}
            <div className="mb-6 p-4 bg-primary/10 rounded-lg border border-primary/20">
              <h4 className="font-medium text-primary mb-2">
                {type === 'create' ? 'Création' : 'Modification'} d'une sous-catégorie
              </h4>
              <p className="text-sm text-primary/80">
                Catégorie parente : <strong>{parentCategory?.name || 'Catégorie sélectionnée'}</strong>
              </p>
              <p className="text-xs text-gray-500 mt-2">
                ID parent: <code className="bg-gray-100 px-1">{parentId}</code>
              </p>
              {type !== 'create' && category && category._id && (
                <p className="text-xs text-gray-500 mt-1">
                  ID sous-catégorie: <code className="bg-gray-100 px-1">{category._id}</code>
                </p>
              )}
            </div>
            
            <div className="space-y-4">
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
                  placeholder="Nom de la sous-catégorie"
                />
              </div>

              {/* Description optionnelle pour les sous-catégories */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description || ''}
                  onChange={handleChange}
                  rows={3}
                  disabled={isProcessing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Description (optionnelle)"
                />
                <p className="text-xs text-gray-500 mt-1">
                  La description est optionnelle pour les sous-catégories.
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
                  <>
                    {type === 'create' && <FolderPlus className="w-4 h-4" />}
                    {type === 'create' ? 'Créer la sous-catégorie' : 'Mettre à jour'}
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SubcategoryModal; 