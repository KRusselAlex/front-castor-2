import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';
import { 
  ChevronRight, 
  ChevronDown, 
  Search, 
  FolderOpen, 
  FolderClosed, 
  Package, 
  Edit, 
  Trash2, 
  Plus, 
  FolderPlus, 
  Loader2 
} from 'lucide-react';

// Import des actions des catégories principales
import { 
  fetchCategoriesAsync, 
  fetchCategoryByIdAsync,
  createCategoryAsync, 
  updateCategoryAsync, 
  deleteCategoryAsync, 
  updateProductCountsAsync
} from '../../../store/categorySlice';

// Import des actions des sous-catégories avec des alias pour éviter les conflits
import {
  fetchSubcategoriesAsync as fetchSubcatsAsync,
  createSubcategoryAsync as createSubcatAsync,
  updateSubcategoryAsync as updateSubcatAsync,
  deleteSubcategoryAsync as deleteSubcatAsync,
} from "../../../store/subcategorySlice";

import CategoryModal from './CategoryModal';
import SubcategoryModal from './SubcategoryModal';

const Categories = () => {
  const dispatch = useDispatch();
  const { items: categories = [], status, error } = useSelector((state) => state.categories);
  const { token } = useSelector((state) => state.auth);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState([]);
  
  // État pour les modales de catégorie
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryModalType, setCategoryModalType] = useState('create');
  const [currentCategory, setCurrentCategory] = useState(null);
  
  // État pour les modales de sous-catégorie
  const [isSubcategoryModalOpen, setIsSubcategoryModalOpen] = useState(false);
  const [subcategoryModalType, setSubcategoryModalType] = useState('create');
  const [currentSubcategory, setCurrentSubcategory] = useState(null);
  const [parentCategory, setParentCategory] = useState(null);
  const [parentId, setParentId] = useState(null);
  
  const [modalError, setModalError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  // Déduplication des catégories pour éviter les clés dupliquées
  const uniqueCategories = categories.reduce((acc, category) => {
    const categoryId = category._id || category.id;
    if (categoryId && !acc.find(cat => (cat._id || cat.id) === categoryId)) {
      acc.push(category);
    }
    return acc;
  }, []);

  const filteredCategories = searchQuery 
    ? uniqueCategories.filter(category => 
        category.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : uniqueCategories;

  const toggleCategory = (categoryId) => {
    if (!categoryId) {
      return;
    }
    
    setExpandedCategories(prev => 
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  // Ouvrir la modale de création de catégorie principale
  const openCreateCategoryModal = () => {
    setCurrentCategory(null);
    setCategoryModalType('create');
    setModalError(null);
    setIsCategoryModalOpen(true);
  };

  // Ouvrir la modale de création de sous-catégorie
  const openCreateSubcategoryModal = (category) => {
    if (!category) return;
    
    // S'assurer que nous avons un ID valide pour le parent (soit id soit _id)
    const parentId = category.id || category._id;
    if (!parentId) {
      toast.error("Impossible de créer une sous-catégorie: ID parent manquant");
      return;
    }
    
    setCurrentSubcategory(null);
    setParentCategory(category);
    setParentId(parentId);
    setSubcategoryModalType('create');
    setModalError(null);
    setIsSubcategoryModalOpen(true);
  };

  // Ouvrir la modale d'édition (catégorie ou sous-catégorie)
  const openEditModal = (category) => {
    if (!category) return;
    
    // Récupérer l'ID (supportant à la fois id et _id)
    const categoryId = category.id || category._id;
    if (!categoryId) {
      toast.error("Impossible d'éditer: ID manquant");
      return;
    }
    
    // Vérifier si c'est une sous-catégorie (présence d'un tiret dans l'ID ou d'un parentId)
    const isSubcategory = categoryId.includes('-') || category.parentId;
    
    if (isSubcategory) {
      // Trouver le parent
      let parentId;
      if (category.parentId) {
        parentId = category.parentId;
      } else {
        // Extraire l'ID du parent à partir de l'ID de la sous-catégorie (ex: CAT001-1 -> CAT001)
        const parts = categoryId.split('-');
        parentId = parts.slice(0, -1).join('-');
      }
      
      const parent = findCategoryById(parentId);
      
      setCurrentSubcategory(category);
      setParentCategory(parent);
      setParentId(parentId);
      setSubcategoryModalType('edit');
      setModalError(null);
      setIsSubcategoryModalOpen(true);
    } else {
      // Catégorie principale
      setCurrentCategory(category);
      setCategoryModalType('edit');
      setModalError(null);
      setIsCategoryModalOpen(true);
    }
  };

  // Ouvrir la modale de suppression (catégorie ou sous-catégorie)
  const openDeleteModal = (category) => {
    if (!category) return;
    
    // Récupérer l'ID (supportant à la fois id et _id)
    const categoryId = category.id || category._id;
    if (!categoryId) {
      toast.error("Impossible de supprimer: ID manquant");
      return;
    }
    
    // Vérifier si c'est une sous-catégorie (présence d'un tiret dans l'ID ou d'un parentId)
    const isSubcategory = categoryId.includes('-') || category.parentId;
    
    if (isSubcategory) {
      let parentId;
      if (category.parentId) {
        parentId = category.parentId;
      } else {
        // Extraire l'ID du parent à partir de l'ID de la sous-catégorie
        const parts = categoryId.split('-');
        parentId = parts.slice(0, -1).join('-');
      }
      
      const parent = findCategoryById(parentId);
      
      setCurrentSubcategory(category);
      setParentCategory(parent);
      setParentId(parentId);
      setSubcategoryModalType('delete');
      setModalError(null);
      setIsSubcategoryModalOpen(true);
    } else {
      setCurrentCategory(category);
      setCategoryModalType('delete');
      setModalError(null);
      setIsCategoryModalOpen(true);
    }
  };

  // Trouver une catégorie par son ID (fonction utilitaire)
  const findCategoryById = (categoryId) => {
    // Recherche récursive dans l'arborescence des catégories
    const findInCategories = (categories) => {
      for (const category of categories) {
        // Vérifier à la fois id et _id
        const currentId = category.id || category._id;
        if (currentId === categoryId) {
          return category;
        }
        if (category.subcategories && category.subcategories.length > 0) {
          const found = findInCategories(category.subcategories);
          if (found) return found;
        }
      }
      return null;
    };
    
    return findInCategories(categories);
  };

  // Créer une nouvelle catégorie principale
  const handleCreateCategory = async (categoryData) => {
    setIsProcessing(true);
    
    try {
      const result = await dispatch(createCategoryAsync(categoryData)).unwrap();
      
      toast.success('Catégorie créée avec succès');
      setIsCategoryModalOpen(false);
      // Rafraîchir la liste des catégories
      dispatch(fetchCategoriesAsync());
    } catch (error) {
      toast.error(`Impossible de créer la catégorie: ${error.message || 'Erreur inconnue'}`);
      setModalError(error?.message || "Erreur lors de la création");
    } finally {
      setIsProcessing(false);
    }
  };

  // Créer une nouvelle sous-catégorie
  const handleCreateSubcategory = useCallback(async (subcategoryData) => {
    
    // Vérifier que parentId est présent
    if (!subcategoryData.parentId) {
      const errorMsg = "ID de la catégorie parente manquant pour créer une sous-catégorie";
      toast.error(errorMsg);
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Utiliser l'alias pour createSubcategoryAsync
      const result = await dispatch(createSubcatAsync(subcategoryData)).unwrap();
      
      toast.success('Sous-catégorie créée avec succès');
      setIsSubcategoryModalOpen(false);
      // Rafraîchir la liste des catégories pour voir la nouvelle sous-catégorie
      dispatch(fetchCategoriesAsync());
      // S'assurer que la catégorie parente est développée
      if (subcategoryData.parentId && !expandedCategories.includes(subcategoryData.parentId)) {
        setExpandedCategories(prev => [...prev, subcategoryData.parentId]);
      }
    } catch (error) {
      toast.error(`Impossible de créer la sous-catégorie: ${error.message || 'Erreur inconnue'}`);
      setModalError(error?.message || "Erreur lors de la création");
    } finally {
      setIsProcessing(false);
    }
  }, [dispatch, expandedCategories]);

  // Mettre à jour une catégorie principale
  const handleUpdateCategory = async (categoryData) => {
    setIsProcessing(true);
    
    try {
      const result = await dispatch(updateCategoryAsync(categoryData)).unwrap();
      
      toast.success(`Catégorie ${categoryData.name} mise à jour avec succès`);
      setIsCategoryModalOpen(false);
      dispatch(fetchCategoriesAsync());
    } catch (error) {
      toast.error(`Impossible de mettre à jour la catégorie: ${error.message}`);
      setModalError(error?.message || "Erreur lors de la mise à jour");
    } finally {
      setIsProcessing(false);
    }
  };

  // Mettre à jour une sous-catégorie
  const handleUpdateSubcategory = useCallback(async (subcategoryData) => {
    setIsProcessing(true);
    
    try {
      // Utiliser l'alias pour updateSubcategoryAsync
      const result = await dispatch(updateSubcatAsync(subcategoryData)).unwrap();
      
      toast.success(`Sous-catégorie ${subcategoryData.name} mise à jour avec succès`);
      setIsSubcategoryModalOpen(false);
      // Rafraîchir les catégories pour voir la mise à jour
      dispatch(fetchCategoriesAsync());
    } catch (error) {
      toast.error(`Impossible de mettre à jour la sous-catégorie: ${error.message || 'Erreur inconnue'}`);
      setModalError(error?.message || "Erreur lors de la mise à jour");
    } finally {
      setIsProcessing(false);
    }
  }, [dispatch]);

  // Supprimer une catégorie principale
  const handleDeleteCategory = (categoryId) => {
    
    // Vérifier si la catégorie a des sous-catégories (cette vérification est aussi faite dans le modal)
    const category = findCategoryById(categoryId);
    if (category && category.subcategories && category.subcategories.length > 0) {
      toast.error("Cette catégorie contient des sous-catégories. Veuillez d'abord supprimer toutes les sous-catégories.");
      return;
    }
    
    setIsProcessing(true);
    
    dispatch(deleteCategoryAsync(categoryId))
      .unwrap()
      .then(() => {
        setIsCategoryModalOpen(false);
        toast.success("Catégorie supprimée avec succès");
        dispatch(fetchCategoriesAsync());
      })
      .catch((error) => {
        
        // Gérer spécifiquement l'erreur de sous-catégories
        if (error.message && error.message.includes("subcategories")) {
          const errorMsg = "Cette catégorie contient des sous-catégories. Veuillez d'abord supprimer toutes les sous-catégories.";
          toast.error(errorMsg);
          setModalError(errorMsg);
        } else {
          toast.error(
            error?.message || "Une erreur est survenue lors de la suppression"
          );
          setModalError(error?.message || "Une erreur est survenue lors de la suppression");
        }
      })
      .finally(() => {
        setIsProcessing(false);
      });
  };

  // Supprimer une sous-catégorie
  const handleDeleteSubcategory = useCallback((categoryId, parentId) => {
    setIsProcessing(true);
    
    // Utiliser l'alias pour deleteSubcategoryAsync
    dispatch(deleteSubcatAsync({ categoryId, parentId }))
      .unwrap()
      .then(() => {
        setIsSubcategoryModalOpen(false);
        toast.success("Sous-catégorie supprimée avec succès");
        // Rafraîchir les catégories pour refléter la suppression
        dispatch(fetchCategoriesAsync());
      })
      .catch((error) => {
        toast.error(
          error?.message || "Une erreur est survenue lors de la suppression"
        );
      })
      .finally(() => {
        setIsProcessing(false);
      });
  }, [dispatch]);

  const handleUpdateProductCounts = async () => {
    try {
      // Appeler directement l'API pour mettre à jour les compteurs
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3005'}/api/category/update-product-counts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        toast.success('Compteurs de produits mis à jour avec succès');
        // Rafraîchir les catégories pour voir les nouveaux compteurs
        dispatch(fetchCategoriesAsync());
      } else {
        toast.error('Erreur lors de la mise à jour des compteurs');
      }
    } catch (error) {
      toast.error(`Erreur: ${error.message}`);
    }
  };

  const renderCategory = (category, level = 0, parentCategory = null) => {
    // Récupérer l'ID (supportant à la fois id et _id)
    const categoryId = category.id || category._id;
    
    const isExpanded = expandedCategories.includes(categoryId);
    const hasSubcategories = category.subcategories && category.subcategories.length > 0;
    
    // Selon la documentation, on ne peut avoir que 2 niveaux (catégorie principale et sous-catégorie)
    const maxLevelReached = level >= 1; // niveau 0 (catégorie), niveau 1 (sous-catégorie)
    
    return (
      <div key={categoryId} style={{ marginLeft: `${level * 20}px` }}>
        <div className="flex items-center justify-between py-3 px-4 hover:bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2">
            {hasSubcategories ? (
              <button
                onClick={() => toggleCategory(categoryId)}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            ) : (
              <div className="w-6" />
            )}
            <div className="flex items-center gap-2">
              {hasSubcategories ? (
                isExpanded ? (
                  <FolderOpen className="w-5 h-5 text-primary" />
                ) : (
                  <FolderClosed className="w-5 h-5 text-primary" />
                )
              ) : (
                <Package className="w-5 h-5 text-gray-400" />
              )}
              <div>
                <h3 className="font-medium text-gray-900 text-lg">{category.name}</h3>
                {category.description && (
                  <p className="text-sm text-gray-500">{category.description}</p>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              {category.productsCount} produits
            </span>
            <div className="flex items-center gap-2">
              <button 
                className="p-1 hover:bg-gray-100 rounded-full"
                onClick={() => openEditModal(category)}
              >
                <Edit className="w-4 h-4" />
              </button>
              <button 
                className="p-1 hover:bg-gray-100 rounded-full text-red-500"
                onClick={() => openDeleteModal(category)}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              {!maxLevelReached && (
                <button 
                  className="p-1 hover:bg-gray-100 rounded-full text-primary"
                  onClick={() => openCreateSubcategoryModal(category)}
                  title={maxLevelReached ? "Profondeur maximale atteinte (2 niveaux max)" : "Ajouter une sous-catégorie"}
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
        {isExpanded && hasSubcategories && (
          <div className="ml-6 border-l border-gray-200">
            {category.subcategories.map((subcategory, subIndex) => {
              // Gérer le cas où subcategory peut être un ID ou un objet
              const subcategoryId = typeof subcategory === 'string' ? subcategory : (subcategory._id || subcategory.id);
              const subcategoryData = typeof subcategory === 'string' ? { _id: subcategory } : subcategory;
              
              return (
                <div key={`subcategory-${subcategoryId || subIndex}-${categoryId}`}>
                  {renderCategory(subcategoryData, level + 1, category)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Catégories</h1>
        <div className="flex gap-2">
          <button 
            className="px-4 py-2 bg-gray-100 text-gray-800 rounded-lg text-sm hover:bg-gray-200 flex items-center gap-2"
            onClick={handleUpdateProductCounts}
          >
            <Package className="w-4 h-4" />
            Mettre à jour les compteurs
          </button>
          <button 
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark flex items-center gap-2"
            onClick={openCreateCategoryModal}
          >
            <FolderPlus className="w-4 h-4" />
            Nouvelle catégorie
          </button>
        </div>
      </div>

      {/* Guide d'utilisation des catégories */}
      <div className="bg-primary/5 p-4 rounded-xl border border-primary/20">
        <h2 className="text-lg font-medium text-primary mb-2">Structure des catégories</h2>
        <p className="text-sm text-gray-700 mb-2">Les catégories sont organisées sur deux niveaux uniquement:</p>
        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1 ml-2">
          <li>Catégorie principale (niveau 1)</li>
          <li>Sous-catégorie (niveau 2)</li>
        </ul>
        <p className="text-sm text-gray-700 mt-2">
          <span className="text-primary font-medium">Astuce:</span> Utilisez le bouton 
          <span className="inline-flex items-center justify-center rounded-full w-4 h-4 bg-primary/10 text-primary mx-1">
            <Plus className="w-3 h-3" />
          </span> 
          à côté de chaque catégorie principale pour créer une sous-catégorie.
        </p>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher une catégorie..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* État de chargement */}
      {status === 'loading' && categories.length === 0 && (
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      )}

      {/* Message d'erreur de chargement */}
      {status === 'failed' && categories.length === 0 && (
        <div className="bg-red-50 p-4 rounded-xl text-red-600">
          <p>Erreur lors du chargement des catégories: {error}</p>
        </div>
      )}

      {/* Liste des catégories */}
      {(status === 'succeeded' || categories.length > 0) && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          {filteredCategories.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              {searchQuery ? (
                <p>Aucune catégorie ne correspond à votre recherche.</p>
              ) : (
                <p>Aucune catégorie n'est disponible. Créez votre première catégorie!</p>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredCategories.map((category, index) => {
                const categoryId = category._id || category.id;
                return (
                  <div key={`category-${categoryId}-${index}`}>
                    {renderCategory(category, 0, null)}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modale pour les catégories principales */}
      {isCategoryModalOpen && (
        <CategoryModal
          isOpen={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          type={categoryModalType}
          category={currentCategory}
          onCreateCategory={handleCreateCategory}
          onUpdateCategory={handleUpdateCategory}
          onDeleteCategory={handleDeleteCategory}
          error={modalError}
          isProcessing={isProcessing}
        />
      )}
      
      {/* Modale pour les sous-catégories */}
      {isSubcategoryModalOpen && (
        <>
          <SubcategoryModal
            isOpen={isSubcategoryModalOpen}
            onClose={() => setIsSubcategoryModalOpen(false)}
            type={subcategoryModalType}
            category={currentSubcategory}
            parentCategory={parentCategory}
            parentId={parentId}
            onCreateSubcategory={handleCreateSubcategory}
            onUpdateSubcategory={handleUpdateSubcategory}
            onDeleteSubcategory={handleDeleteSubcategory}
            error={modalError}
            isProcessing={isProcessing}
          />
        </>
      )}
    </div>
  );
};

export default Categories; 