import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchProductsThunk } from "../../store/productSlice";
import { fetchCategoriesAsync } from "../../store/categorySlice";
import ProductCard from "./ProductCard";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter, faSort, faSearch, faSpinner, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

const ProductList = ({ initialCategory, disablePagination = false, maxProducts = null }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { products = [], loadingAllProducts: loading, error, pagination } = useSelector((state) => state.products || {});
  const { items: categories = [], status: categoriesStatus } = useSelector((state) => state.categories || {});
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "all");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(12);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [localProducts, setLocalProducts] = useState([]);
  const [apiError, setApiError] = useState(null);


  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);


  useEffect(() => {
    const filters = {};
    
    if (selectedCategory && selectedCategory !== "all") {
      filters.categories = selectedCategory;
    }
    
  
    filters.is_flash = false;
    
    switch (sortBy) {
      case "priceAsc":
        filters.sort = "price";
        filters.order = "asc";
        break;
      case "priceDesc":
        filters.sort = "price";
        filters.order = "desc";
        break;
      case "oldest":
        filters.sort = "createdAt";
        filters.order = "asc";
        break;
      case "newest":
      default:
        filters.sort = "createdAt";
        filters.order = "desc";
        break;
    }
    
    dispatch(fetchProductsThunk({ filters, page: currentPage, limit }))
      .catch(err => {
        setApiError(err.message);
      });
  }, [dispatch, selectedCategory, sortBy, currentPage, limit]);


  useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      setCurrentPage(1); 
    }
  }, [initialCategory]);

  useEffect(() => {
    if (Array.isArray(products) && products.length > 0) {

      let filteredProducts = products;
  
      if (searchTerm) {
        filteredProducts = products.filter(product => 
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );

      }
      
     
      filteredProducts = filteredProducts.filter(product => product?.is_flash === false);

      // Limiter le nombre de produits si maxProducts est défini
      if (maxProducts && filteredProducts.length > maxProducts) {
        filteredProducts = filteredProducts.slice(0, maxProducts);
      }
      
      setLocalProducts(filteredProducts);
      setApiError(null); 
    } else {

      setLocalProducts([]);
    }
  }, [products, searchTerm, maxProducts]);



  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  // Calcul des pages pour la pagination
  const totalPages = pagination?.totalPages || 1;

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setCurrentPage(1); // Réinitialiser la pagination lors du changement de catégorie
  };

  const handleSortChange = (sort) => {
    setSortBy(sort);
    setCurrentPage(1); // Réinitialiser la pagination lors du changement de tri
  };

  if (apiError && localProducts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-600">
        <div className="text-xl font-semibold mb-2">Une erreur est survenue</div>
        <p className="text-gray-500">{apiError}</p>
      </div>
    );
  }

 
  const formatPrice = (priceInFrancs) => {
    return new Intl.NumberFormat('fr-FR').format(priceInFrancs);
  };

  return (
    <div className=" mx-auto px-4 py-8">
      {/* Filters Section */}
      <div className="bg-white rounded-md shadow-sm p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-full focus:border-secondary focus:outline-none transition-colors"
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>

          {/* Categories */}
          {/* <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
            <button
              onClick={() => handleCategorySelect("all")}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                selectedCategory === "all"
                  ? "bg-gradient-brown text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              Tous les produits
            </button>
            {Array.isArray(categories) && categories.map(category => (
              <button
                key={category?._id || Math.random()}
                onClick={() => handleCategorySelect(category?._id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCategory === category?._id
                    ? "bg-gradient-brown text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {category?.name || 'Catégorie'}
              </button>
            ))}
          </div> */}

          {/* Sort */}
          {/* <div className="relative group">
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="appearance-none bg-gray-100 px-4 py-2 pr-10 rounded-lg text-gray-600 cursor-pointer hover:bg-gray-200 transition-colors focus:outline-none"
            >
              {sortOptions.map(option => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
            <FontAwesomeIcon
              icon={faSort}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
          </div> */}
        </div>
      </div>

      {/* Products Grid */}
      {loading || categoriesStatus === 'loading' ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <FontAwesomeIcon icon={faSpinner} className="text-4xl text-secondary animate-spin" />
        </div>
      ) : Array.isArray(localProducts) && localProducts.length > 0 ? (
        <>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {localProducts.map((product) => (
              product ? (
                <motion.div key={product?._id || Math.random()} variants={itemVariants}>
                  <ProductCard product={product} formatPrice={formatPrice} />
                </motion.div>
              ) : null
            ))}
          </motion.div>

                                {/* Pagination ou Bouton Voir Plus */}
           {!disablePagination && totalPages > 1 ? (
             <div className="flex justify-center mt-12">
               <div className="flex items-center space-x-2">
                 <button
                   onClick={() => handlePageChange(currentPage - 1)}
                   disabled={currentPage === 1}
                   className={`w-10 h-10 rounded-full flex items-center justify-center ${
                     currentPage === 1
                       ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                       : 'bg-white border border-gray-200 text-gray-700 hover:bg-secondary hover:text-white'
                   }`}
                 >
                   <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
                 </button>
                 
                 {[...Array(totalPages)].map((_, index) => {
                   const pageNumber = index + 1;
                   // Afficher seulement un nombre limité de pages
                   if (
                     pageNumber === 1 ||
                     pageNumber === totalPages ||
                     (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                   ) {
                     return (
                       <button
                         key={pageNumber}
                         onClick={() => handlePageChange(pageNumber)}
                         className={`w-10 h-10 rounded-full flex items-center justify-center ${
                           currentPage === pageNumber
                             ? 'bg-gradient-brown text-white'
                             : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-100'
                         }`}
                       >
                         {pageNumber}
                       </button>
                     );
                   } else if (
                     (pageNumber === currentPage - 2 && currentPage > 3) ||
                     (pageNumber === currentPage + 2 && currentPage < totalPages - 2)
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
                   onClick={() => handlePageChange(currentPage + 1)}
                   disabled={currentPage === totalPages}
                   className={`w-10 h-10 rounded-full flex items-center justify-center ${
                     currentPage === totalPages
                       ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                       : 'bg-white border border-gray-200 text-gray-700 hover:bg-secondary hover:text-white'
                   }`}
                 >
                   <FontAwesomeIcon icon={faChevronRight} className="text-xs" />
                 </button>
               </div>
             </div>
           ) : disablePagination && maxProducts && products.length > maxProducts ? (
             <div className="flex justify-center mt-8">
               <button 
                 onClick={() => navigate(`/products?category=${selectedCategory}`)}
                 className="px-6 py-3 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:from-[#A0522D] hover:to-[#CD853F] transition-all duration-300 font-medium"
               >
                 Voir plus de produits
               </button>
             </div>
           ) : null}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-600">
          <div className="text-xl font-semibold mb-2">Aucun produit trouvé</div>
          <p className="text-gray-500">Essayez de modifier vos filtres de recherche</p>
        </div>
      )}
    </div>
  );
};

export default ProductList;
