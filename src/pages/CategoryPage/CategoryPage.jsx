import React, { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSort, faSearch, faSpinner, faTag } from '@fortawesome/free-solid-svg-icons';
import ProductCard from '../ProductPage/ProductCard';
import { useSelector } from 'react-redux';
import { fetchCategoryById, fetchCategoryProducts } from '../../services/categoryService';

const CategoryPage = () => {
  const { categoryId } = useParams();
  const location = useLocation();
  const { category, includeSubcategories, subcategories } = location.state || {};
  
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [categoryInfo, setCategoryInfo] = useState(null);
  const [sortBy, setSortBy] = useState("newest");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const productsPerPage = 12;

  // Charger les produits de la catégorie et des sous-catégories si nécessaire
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        if (categoryId) {
          // Récupérer les informations de catégorie si elles ne sont pas déjà disponibles
          if (!categoryInfo) {
            if (category) {
              setCategoryInfo(category);
            } else {
              const categoryResponse = await fetchCategoryById(categoryId);
              if (categoryResponse.success) {
                setCategoryInfo(categoryResponse.category);
              } else {
                console.error("Erreur lors de la récupération des informations de la catégorie:", categoryResponse.message);
                setCategoryInfo({ name: 'Catégorie' });
              }
            }
          }
          
          // Récupérer les produits de la catégorie avec ses sous-catégories
          const productsResponse = await fetchCategoryProducts(categoryId);
          if (productsResponse.success) {
            setProducts(productsResponse.products || []);
          } else {
            console.error("Erreur lors de la récupération des produits:", productsResponse.message);
            setProducts([]);
          }
        } else {
          // Si aucun categoryId n'est fourni
          setCategoryInfo({ name: 'Tous les produits' });
          setProducts([]);
        }
      } catch (error) {
        console.error('Erreur générale lors du chargement des produits:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryId, category, categoryInfo]);

  // Réinitialiser la pagination quand on change de sous-catégorie
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSubcategory]);

  // Protéger contre les undefined avant d'appliquer filter
  const safeProducts = products || [];

  // Filtrer et trier les produits
  const filteredAndSortedProducts = safeProducts
    .filter(product => {
      // Filtre par recherche
      const matchesSearch = product && product.name && 
        product.name.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Filtre par sous-catégorie si une est sélectionnée
      const matchesSubcategory = !selectedSubcategory || 
        (product.subcategory && product.subcategory === selectedSubcategory) ||
        (product.subcategories && product.subcategories.includes(selectedSubcategory));
      
      return matchesSearch && matchesSubcategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "priceAsc":
          return (a.discounted_price || a.price || 0) - (b.discounted_price || b.price || 0);
        case "priceDesc":
          return (b.discounted_price || b.price || 0) - (a.discounted_price || a.price || 0);
        case "oldest":
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        default:
          return new Date(b.createdAt || Date.now()) - new Date(a.createdAt || 0);
      }
    });

  // Pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredAndSortedProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredAndSortedProducts.length / productsPerPage);

  const sortOptions = [
    { id: "newest", name: "Plus récents" },
    { id: "oldest", name: "Plus anciens" },
    { id: "priceAsc", name: "Prix croissant" },
    { id: "priceDesc", name: "Prix décroissant" },
  ];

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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[400px]">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="text-primary text-4xl"
        >
          <FontAwesomeIcon icon={faSpinner} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary mb-2">
          {categoryId === 'all' ? 'Tous les produits' : categoryInfo?.name || 'Catégorie'}
          {selectedSubcategory && (
            <span className="text-lg font-normal text-accent ml-2">
              - {subcategories?.find(sub => sub._id === selectedSubcategory)?.name}
            </span>
          )}
        </h1>
        
        {subcategories && subcategories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-accent font-medium">Sous-catégories :</span>
            <button
              onClick={() => setSelectedSubcategory(null)}
              className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 transition-all ${
                !selectedSubcategory
                  ? 'bg-[#8B4513] text-white'
                  : 'bg-primary/10 text-secondary hover:bg-primary/20'
              }`}
            >
              <FontAwesomeIcon icon={faTag} className="text-xs" />
              Toutes
            </button>
            {subcategories.map(subcat => (
              <button
                key={subcat._id}
                onClick={() => setSelectedSubcategory(subcat._id)}
                className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 transition-all ${
                  selectedSubcategory === subcat._id
                    ? 'bg-[#8B4513] text-white'
                    : 'bg-primary/10 text-secondary hover:bg-primary/20'
                }`}
              >
                <FontAwesomeIcon icon={faTag} className="text-xs" />
                {subcat.name}
              </button>
            ))}
          </div>
        )}
        
        <p className="text-accent">
          {filteredAndSortedProducts.length} produit{filteredAndSortedProducts.length !== 1 ? 's' : ''} disponible{filteredAndSortedProducts.length !== 1 ? 's' : ''}
          {selectedSubcategory && (
            <span className="ml-2 text-sm">
              dans {subcategories?.find(sub => sub._id === selectedSubcategory)?.name}
            </span>
          )}
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder={
                  selectedSubcategory 
                    ? `Rechercher dans ${subcategories?.find(sub => sub._id === selectedSubcategory)?.name}...`
                    : "Rechercher dans cette catégorie..."
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border-2 border-primary rounded-full focus:border-secondary focus:outline-none transition-colors"
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-accent"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-primary/10 px-4 py-2 pr-10 rounded-lg text-secondary cursor-pointer hover:bg-primary/20 transition-colors focus:outline-none"
            >
              {sortOptions.map(option => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
            <FontAwesomeIcon
              icon={faSort}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-accent pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {currentProducts.length > 0 ? (
        <>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {currentProducts.map((product) => (
              <motion.div key={product._id} variants={itemVariants}>
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8 gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <motion.button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    currentPage === page
                      ? "bg-gradient-brown text-white"
                      : "bg-primary/10 text-secondary hover:bg-primary/20"
                  }`}
                >
                  {page}
                </motion.button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center min-h-[400px] text-secondary">
          <div className="text-xl font-semibold mb-2">Aucun produit trouvé</div>
          <p className="text-accent">Essayez de modifier vos filtres de recherche</p>
        </div>
      )}
    </div>
  );
};

export default CategoryPage; 