import React, { useState, useEffect } from "react";
import AddProduct from "./AddProduct";
import { Plus, Package, Edit2, Trash2, ChevronLeft, ChevronRight, Eye, Search, Filter, X, ChevronUp, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { 
  fetchProductsAdminThunk, 
  deleteProductThunk,
  setPage,
  setFilters,
  clearFilters
} from "../../../store/productSlice";
import { fetchCategoriesAsync } from "../../../store/categorySlice";
import { fetchSubcategoriesAsync } from "../../../store/subcategorySlice";
import { toast } from "react-toastify";
import EditProduct from "./EditProduct";

function Product() {
  const dispatch = useDispatch();
  const { 
    products, 
    loadingAllProducts: loading, 
    error, 
    pagination = { currentPage: 1, totalPages: 1, totalItems: 0, limit: 10 },
    filters: reduxFilters = { status: "", is_flash: "" }
  } = useSelector((state) => state.products);
  const { items: categories = [], status: categoriesStatus } = useSelector((state) => state.categories);
  const { items: allSubcategories = [] } = useSelector((state) => state.subcategories);
  
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditProduct, setShowEditProduct] = useState(false);
  const [hoveredRow, setHoveredRow] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [limit] = useState(10);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [productToView, setProductToView] = useState(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  
  // Filtres locaux pour l'interface (seront synchronisés avec Redux)
  const [localFilters, setLocalFilters] = useState({
    searchTerm: "",
    isFlash: "all",
    category: "all",
    subcategory: "all",
    status: "all"
  });
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategorySubcategories, setSelectedCategorySubcategories] = useState([]);

  // Charger les produits avec pagination et filtres
  useEffect(() => {
    dispatch(fetchProductsAdminThunk({ 
      page: pagination.currentPage, 
      limit 
    }));
  }, [dispatch, pagination.currentPage, limit, reduxFilters]);

  // Synchroniser les filtres locaux avec Redux et déclencher la recherche
  useEffect(() => {
    // Mettre à jour les filtres Redux
    const reduxFiltersToUpdate = {};
    if (localFilters.status !== "all") reduxFiltersToUpdate.status = localFilters.status;
    if (localFilters.isFlash !== "all") reduxFiltersToUpdate.is_flash = localFilters.isFlash === "flash";
    if (localFilters.searchTerm) reduxFiltersToUpdate.search = localFilters.searchTerm;
    
    if (Object.keys(reduxFiltersToUpdate).length > 0) {
      dispatch(setFilters(reduxFiltersToUpdate));
    } else {
      dispatch(clearFilters());
    }
    
    // Réinitialiser à la première page lors du changement de filtres
    if (pagination.currentPage !== 1) {
      dispatch(setPage(1));
    }
  }, [localFilters.status, localFilters.isFlash, localFilters.searchTerm, dispatch, pagination.currentPage]);

  // Charger les catégories
  useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);
  
  // Mettre à jour les sous-catégories disponibles quand la catégorie sélectionnée change
  useEffect(() => {
    if (localFilters.category === "all") {
      setSelectedCategorySubcategories([]);
      // Réinitialiser la sous-catégorie sélectionnée si la catégorie est réinitialisée
      setLocalFilters(prev => ({ ...prev, subcategory: "all" }));
    } else {
      // Charger les sous-catégories pour la catégorie sélectionnée
      dispatch(fetchSubcategoriesAsync(localFilters.category));
    }
  }, [localFilters.category, dispatch]);
  
  // Mettre à jour la liste des sous-catégories disponibles pour la catégorie sélectionnée
  useEffect(() => {
    if (localFilters.category === "all") {
      setSelectedCategorySubcategories([]);
    } else {
      const categorySubcategories = allSubcategories.filter(
        subcategory => subcategory.parentId === localFilters.category
      );
      setSelectedCategorySubcategories(categorySubcategories);
      
      // Réinitialiser la sous-catégorie si elle n'appartient plus à la catégorie sélectionnée
      if (localFilters.subcategory !== "all") {
        const subcategoryExists = categorySubcategories.some(
          sub => sub._id === localFilters.subcategory
        );
        if (!subcategoryExists) {
          setLocalFilters(prev => ({ ...prev, subcategory: "all" }));
        }
      }
    }
  }, [localFilters.category, allSubcategories, localFilters.subcategory]);
  
  // Filtrer les produits
  useEffect(() => {
    if (!products) return;
    
    let result = [...products];
    
    // Filtre par recherche textuelle
    if (localFilters.searchTerm) {
      const term = localFilters.searchTerm.toLowerCase();
      result = result.filter(product => 
        product.name.toLowerCase().includes(term)
      );
    }
    
    // Filtre par statut de vente flash
    if (localFilters.isFlash !== "all") {
      const isFlash = localFilters.isFlash === "flash";
      result = result.filter(product => product.is_flash === isFlash);
    }
    
    // Filtre par catégorie
    if (localFilters.category !== "all") {
      result = result.filter(product => product.parentCategory === localFilters.category);
    }
    
    // Filtre par sous-catégorie
    if (localFilters.subcategory !== "all") {
      result = result.filter(product => product.subcategory === localFilters.subcategory);
    }

    // Filtre par statut
    if (localFilters.status !== "all") {
      result = result.filter(product => product.status === localFilters.status);
    }
    
    setFilteredProducts(result);
  }, [products, localFilters]);

  const handleButtonClick = () => {
    setShowAddProduct(true);
  };

  const handleEditClick = (product) => {
    setSelectedProduct(product);
    setShowEditProduct(true);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setIsDeleteModalOpen(true);
  };
  
  const handleViewClick = (product) => {
    setProductToView(product);
    setIsViewModalOpen(true);
    setIsDescriptionExpanded(false); // Réinitialiser l'état de la description
  };
  
  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setProductToView(null);
  };
  
  const handleRowClick = (product) => {
    handleViewClick(product);
  };
  
  const handleFilterChange = (key, value) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Si on change la catégorie, on réinitialise la sous-catégorie
    if (key === "category") {
      setLocalFilters(prev => ({
        ...prev,
        [key]: value,
        subcategory: "all"
      }));
    } else {
      setLocalFilters(prev => ({
        ...prev,
        [key]: value
      }));
    }
  };
  
  const resetFilters = () => {
    setLocalFilters({
      searchTerm: "",
      isFlash: "all",
      category: "all",
      subcategory: "all",
      status: "all"
    });
  };

  const confirmDelete = async () => {
    try {
      await dispatch(deleteProductThunk(productToDelete._id)).unwrap();
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
      toast.success("Produit supprimé avec succès !");
    } catch (error) {
      toast.error("Erreur lors de la suppression du produit");
    }
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setProductToDelete(null);
  };

  const toggleAddProduct = () => {
    setShowAddProduct((prev) => !prev);
  };

  const toggleEditProduct = () => {
    setShowEditProduct((prev) => !prev);
  };

  const closeAddForm = () => {
    setShowAddProduct(false);
    // Rafraîchir la liste des produits
    dispatch(fetchProductsAdminThunk({ 
      page: pagination.currentPage, 
      limit 
    }));
  };

  const closeEditForm = () => {
    setShowEditProduct(false);
    setSelectedProduct(null);
    // Rafraîchir la liste des produits
    dispatch(fetchProductsAdminThunk({ 
      page: pagination.currentPage, 
      limit 
    }));
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination?.totalPages) {
      dispatch(setPage(newPage));
    }
  };

  const defaultImage = "/images/placeholder-150.png";

  // Formatage des prix (les prix sont déjà en francs CFA dans la base de données)
  const formatPrice = (priceInFrancs) => {
    return new Intl.NumberFormat('fr-FR').format(priceInFrancs);
  };

  // Skeleton Loader pour table
  const renderSkeletonLoader = (index) => (
    <tr key={index}>
      {Array(7)
        .fill(null)
        .map((_, idx) => (
          <td key={idx} className="py-4 px-4">
            <div className="h-4 bg-gray-200 rounded-md animate-pulse"></div>
          </td>
        ))}
    </tr>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-4"
    >
      <AnimatePresence mode="wait">
        {!showAddProduct && !showEditProduct ? (
          <motion.div 
            key="product-list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-4 sm:px-6 lg:px-8"
          >
            <div className="sm:flex sm:items-center">
              <div className="sm:flex-auto">
                <h1 className="text-2xl font-bold text-gray-900">Produits</h1>
                <p className="mt-2 text-sm text-gray-600">
                  Gérez votre catalogue de produits et leurs catégories.
                </p>
              </div>
              <motion.div 
                className="mt-4 sm:ml-16 sm:mt-0 sm:flex-none"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <button
                  type="button"
                  onClick={handleButtonClick}
                  className="flex items-center rounded-md bg-gradient-to-r from-[#8B4513] to-[#D2691E] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-lg hover:shadow-xl transition-all duration-300 ease-in-out"
                >
                  <Plus className="mr-2 h-5 w-5" /> Ajouter un produit
                </button>
              </motion.div>
            </div>
            
            {/* Filtres */}
            <div className="mt-6 bg-white p-4 rounded-lg shadow-sm">
              <div className="flex flex-col sm:flex-row gap-4 items-center flex-wrap">
                <div className="w-full sm:w-64 relative">
                  <input
                    type="text"
                    placeholder="Rechercher un produit..."
                    className="w-full pl-9 pr-4 py-2 rounded-md border border-gray-300 focus:ring-[#8B4513] focus:border-[#8B4513] focus:outline-none"
                    value={localFilters.searchTerm}
                    onChange={(e) => handleFilterChange("searchTerm", e.target.value)}
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                </div>
                
                <div className="w-full sm:w-48">
                  <select
                    className="w-full py-2 px-3 rounded-md border border-gray-300 focus:ring-[#8B4513] focus:border-[#8B4513] focus:outline-none"
                    value={localFilters.isFlash}
                    onChange={(e) => handleFilterChange("isFlash", e.target.value)}
                  >
                    <option value="all">Tous les produits</option>
                    <option value="flash">Ventes flash</option>
                    <option value="regular">Produits standards</option>
                  </select>
                </div>
                
                <div className="w-full sm:w-48">
                  <select
                    className="w-full py-2 px-3 rounded-md border border-gray-300 focus:ring-[#8B4513] focus:border-[#8B4513] focus:outline-none"
                    value={localFilters.category}
                    onChange={(e) => handleFilterChange("category", e.target.value)}
                  >
                    <option value="all">Toutes les catégories</option>
                    {categories.map(category => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="w-full sm:w-48">
                  <select
                    className="w-full py-2 px-3 rounded-md border border-gray-300 focus:ring-[#8B4513] focus:border-[#8B4513] focus:outline-none"
                    value={localFilters.subcategory}
                    onChange={(e) => handleFilterChange("subcategory", e.target.value)}
                    disabled={localFilters.category === "all" || selectedCategorySubcategories.length === 0}
                  >
                    <option value="all">Toutes les sous-catégories</option>
                    {selectedCategorySubcategories.map(subcategory => (
                      <option key={subcategory._id} value={subcategory._id}>
                        {subcategory.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="w-full sm:w-48">
                  <select
                    className="w-full py-2 px-3 rounded-md border border-gray-300 focus:ring-[#8B4513] focus:border-[#8B4513] focus:outline-none"
                    value={localFilters.status}
                    onChange={(e) => handleFilterChange("status", e.target.value)}
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="approved">Approuvé</option>
                    <option value="pending">En attente</option>
                    <option value="rejected">Rejeté</option>
                  </select>
                </div>
                
                {(localFilters.searchTerm || localFilters.isFlash !== "all" || localFilters.category !== "all" || localFilters.subcategory !== "all" || localFilters.status !== "all") && (
                  <button
                    onClick={resetFilters}
                    className="flex items-center text-sm text-gray-600 hover:text-[#8B4513]"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Réinitialiser
                  </button>
                )}
              </div>
            </div>
            
            <div className="mt-8 flow-root">
              <div className="-mx-4 -my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 align-middle">
                  <motion.div 
                    className="overflow-hidden rounded-lg shadow-md"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          {["Image", "Nom", "Prix", "Prix promotionnel", "Vente Flash", "Status", "Date d'expiration", "Actions"].map((header, index) => (
                            <th
                              key={index}
                              scope="col"
                              className="py-4 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {loading
                          ? Array(5)
                              .fill(null)
                              .map((_, index) => renderSkeletonLoader(index))
                          : filteredProducts && filteredProducts.length > 0
                          ? filteredProducts.map((product) => {
                              const productImage =
                                product.images && product.images.length > 0
                                  ? product.images[0]
                                  : defaultImage;

                              return (
                                <motion.tr 
                                  key={product._id}
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  whileHover={{ backgroundColor: "#f9fafb" }}
                                  onHoverStart={() => setHoveredRow(product._id)}
                                  onHoverEnd={() => setHoveredRow(null)}
                                  className="transition-colors duration-200 cursor-pointer"
                                  onClick={() => handleRowClick(product)}
                                >
                                  <td className="py-4 px-4">
                                    <motion.img
                                      src={productImage}
                                      alt={product.name}
                                      className="w-16 h-16 object-cover rounded-lg shadow-sm"
                                      whileHover={{ scale: 1.1 }}
                                      transition={{ duration: 0.2 }}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleViewClick(product);
                                      }}
                                    />
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className="text-sm font-medium text-gray-900">{product.name}</div>
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className="text-sm text-gray-600">{formatPrice(product.price)} FCFA</div>
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className="text-sm text-green-600 font-medium">
                                      {product.discounted_price ? `${formatPrice(product.discounted_price)} FCFA` : "-"}
                                    </div>
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className={`text-sm font-medium ${product.is_flash ? 'text-orange-600' : 'text-gray-500'}`}>
                                      {product.is_flash ? (
                                        <div className="flex items-center gap-1">
                                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                            Flash
                                          </span>
                                        </div>
                                      ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                          Non
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className="text-sm font-medium">
                                      {(() => {
                                        switch (product.status) {
                                          case 'approved':
                                            return (
                                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                Approuvé
                                              </span>
                                            );
                                          case 'pending':
                                            return (
                                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                En attente
                                              </span>
                                            );
                                          case 'rejected':
                                            return (
                                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                Rejeté
                                              </span>
                                            );
                                          default:
                                            return (
                                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                {product.status || 'Approuvé'}
                                              </span>
                                            );
                                        }
                                      })()}
                                    </div>
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className="text-sm text-gray-600">
                                      {product.expiration ? new Date(product.expiration).toLocaleDateString("fr-FR") : "-"}
                                    </div>
                                  </td>
                                  <td className="py-4 px-4">
                                    <div className="flex space-x-3" onClick={(e) => e.stopPropagation()}>
                                      {/* <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="text-gray-600 hover:text-gray-800"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleViewClick(product);
                                        }}
                                      >
                                        <Eye className="w-5 h-5" />
                                      </motion.button> */}
                                      <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="text-blue-600 hover:text-blue-800"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleEditClick(product);
                                        }}
                                      >
                                        <Edit2 className="w-5 h-5" />
                                      </motion.button>
                                      <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="text-red-600 hover:text-red-800"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteClick(product);
                                        }}
                                      >
                                        <Trash2 className="w-5 h-5" />
                                      </motion.button>
                                    </div>
                                  </td>
                                </motion.tr>
                              );
                            })
                          : !loading && (
                              <tr>
                                <td colSpan="8">
                                  <motion.div 
                                    className="text-center py-12"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5 }}
                                  >
                                    <div className="flex flex-col items-center p-8 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50">
                                      <Package className="w-16 h-16 text-gray-400" />
                                      <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                        {localFilters.searchTerm || localFilters.isFlash !== "all" || localFilters.category !== "all" || localFilters.subcategory !== "all" || localFilters.status !== "all"
                                          ? "Aucun produit ne correspond à votre recherche" 
                                          : "Aucun produit disponible"}
                                      </h3>
                                      <p className="mt-2 text-sm text-gray-500">
                                        {localFilters.searchTerm || localFilters.isFlash !== "all" || localFilters.category !== "all" || localFilters.subcategory !== "all" || localFilters.status !== "all"
                                          ? "Essayez de modifier vos filtres de recherche" 
                                          : "Commencez par ajouter votre premier produit."}
                                      </p>
                                      {localFilters.searchTerm || localFilters.isFlash !== "all" || localFilters.category !== "all" || localFilters.subcategory !== "all" || localFilters.status !== "all" ? (
                                        <motion.button
                                          whileHover={{ scale: 1.05 }}
                                          whileTap={{ scale: 0.95 }}
                                          className="mt-6 flex items-center gap-2 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-all duration-300"
                                          onClick={resetFilters}
                                        >
                                          Réinitialiser les filtres
                                        </motion.button>
                                      ) : (
                                        <motion.button
                                          whileHover={{ scale: 1.05 }}
                                          whileTap={{ scale: 0.95 }}
                                          className="mt-6 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-md shadow-lg hover:shadow-xl transition-all duration-300"
                                          onClick={handleButtonClick}
                                        >
                                          <Plus className="w-5 h-5" />
                                          Ajouter un produit
                                        </motion.button>
                                      )}
                                    </div>
                                  </motion.div>
                                </td>
                              </tr>
                            )}
                      </tbody>
                    </table>
                  </motion.div>
                </div>
              </div>
            </div>
            
            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      pagination.currentPage === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-secondary hover:text-white'
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  
                  {[...Array(pagination.totalPages)].map((_, index) => {
                    const pageNumber = index + 1;
                    // Afficher seulement un nombre limité de pages
                    if (
                      pageNumber === 1 ||
                      pageNumber === pagination.totalPages ||
                      (pageNumber >= pagination.currentPage - 1 && pageNumber <= pagination.currentPage + 1)
                    ) {
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => handlePageChange(pageNumber)}
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            pagination.currentPage === pageNumber
                              ? 'bg-gradient-brown text-white'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    } else if (
                      (pageNumber === pagination.currentPage - 2 && pagination.currentPage > 3) ||
                      (pageNumber === pagination.currentPage + 2 && pagination.currentPage < pagination.totalPages - 2)
                    ) {
                      return (
                        <span key={pageNumber} className="w-10 h-10 flex items-center justify-center text-gray-500">
                          ...
                        </span>
                      );
                    }
                    return null;
                  })}
                  
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      pagination.currentPage === pagination.totalPages
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-white border border-gray-200 text-gray-700 hover:bg-secondary hover:text-white'
                    }`}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        ) : showAddProduct ? (
          <motion.div
            key="add-product"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <AddProduct
              toggleAddProduct={toggleAddProduct}
              onProductAdded={closeAddForm}
            />
          </motion.div>
        ) : (
          <motion.div
            key="edit-product"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <EditProduct
              toggleEditProduct={toggleEditProduct}
              onProductUpdated={closeEditForm}
              product={selectedProduct}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de confirmation de suppression */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmer la suppression</h3>
            <p className="text-gray-600 mb-4">
              Êtes-vous sûr de vouloir supprimer le produit "{productToDelete?.name}" ? Cette action est irréversible.
            </p>
            <div className="flex justify-end space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={cancelDelete}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Annuler
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
              >
                Supprimer
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
      
      {/* Modal de visualisation de produit */}
      {isViewModalOpen && productToView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-auto"
          >
            {/* Header de la modale */}
            <div className="p-6 border-b border-gray-200 flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{productToView.name}</h3>
                <div className="flex items-center gap-4 mt-1">
                  <p className="text-sm text-gray-500">ID: {productToView._id}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">•</span>
                    <span className="text-sm text-gray-500">Statut: </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      productToView.status === 'approved' 
                        ? 'bg-green-100 text-green-800' 
                        : productToView.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {productToView.status === 'approved' ? '✅ Approuvé' : 
                       productToView.status === 'pending' ? '⏳ En attente' : 
                       '❌ Rejeté'}
                    </span>
                  </div>
                  {productToView.expiration && (
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">•</span>
                      <span className="text-sm text-gray-500">Expire le: </span>
                      <span className="text-sm font-medium text-gray-700">
                        {new Date(productToView.expiration).toLocaleDateString("fr-FR", {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <button 
                onClick={closeViewModal}
                className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Images du produit */}
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Package className="w-5 h-5 mr-2 text-[#8B4513]" />
                    Images du produit
                  </h4>
                  {productToView.images && productToView.images.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {productToView.images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img 
                            src={image}
                            alt={`${productToView.name} - Image ${index + 1}`}
                            className="w-full h-48 object-cover rounded-lg shadow-md group-hover:shadow-lg transition-shadow duration-200"
                          />
                          <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                            {index + 1}/{productToView.images.length}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
                      <div className="text-center">
                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">Aucune image disponible</p>
                      </div>
                    </div>
                  )}
                </div>
                
                {/* Informations du produit */}
                <div className="space-y-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Edit2 className="w-5 h-5 mr-2 text-[#8B4513]" />
                    Informations du produit
                  </h4>
                  
                  <div className="space-y-4">
                    {/* Prix et Vente flash */}
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Prix</p>
                          <p className="text-2xl font-bold text-gray-900">{formatPrice(productToView.price)} FCFA</p>
                          
                          {productToView.discounted_price && (
                            <div className="mt-2">
                              <p className="text-sm text-gray-600">Prix promotionnel</p>
                              <p className="text-xl font-semibold text-green-600">{formatPrice(productToView.discounted_price)} FCFA</p>
                              <p className="text-sm text-green-600 font-medium">
                                {Math.round(((productToView.price - productToView.discounted_price) / productToView.price) * 100)}% de réduction
                              </p>
                            </div>
                          )}
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Vente flash</p>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                            productToView.is_flash 
                              ? 'bg-orange-100 text-orange-800 border border-orange-200' 
                              : 'bg-gray-100 text-gray-800 border border-gray-200'
                          }`}>
                            {productToView.is_flash ? '🔥 Oui' : '❌ Non'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                  
                    
                    {/* Catégorie et Sous-catégorie */}
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Catégorie</p>
                          <p className="text-base font-medium text-gray-900">
                            {categories.find(cat => cat._id === productToView.parentCategory)?.name || "Non spécifiée"}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-2">Sous-catégorie</p>
                          <p className="text-base font-medium text-gray-900">
                            {categories
                              .flatMap(cat => cat.subcategories)
                              .find(subcat => subcat?._id === productToView.subcategory)?.name || "Non spécifiée"}
                          </p>
                        </div>
                      </div>
                    </div>
  {/* Description */}
  {productToView.description && (
                      <div className="bg-white p-4 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm font-medium text-gray-700">Description</p>
                          <button
                            onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                            className="flex items-center gap-2 text-sm text-[#8B4513] hover:text-[#D2691E] transition-colors"
                          >
                            {isDescriptionExpanded ? (
                              <>
                                <span>Réduire</span>
                                <ChevronUp className="w-4 h-4" />
                              </>
                            ) : (
                              <>
                                <span>Développer</span>
                                <ChevronDown className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </div>
                        
                        <div className="relative">
                          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                            isDescriptionExpanded ? 'max-h-none' : 'max-h-16'
                          }`}>
                            <p className={`text-base text-gray-900 leading-relaxed ${
                              !isDescriptionExpanded ? 'line-clamp-2' : ''
                            }`}>
                              {productToView.description}
                            </p>
                          </div>
                          
                          {!isDescriptionExpanded && (
                            <div className="absolute bottom-0 right-0 bg-gradient-to-l from-white via-white to-transparent w-16 h-6" />
                          )}
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>
            
            {/* Footer de la modale */}
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 bg-gray-50">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={closeViewModal}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 font-medium transition-colors"
              >
                Fermer
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  closeViewModal();
                  handleEditClick(productToView);
                }}
                className="flex items-center px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Modifier le produit
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}

export default Product;
