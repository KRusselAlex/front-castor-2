import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProductsThunk, fetchFlashProductsThunk } from '../../store/productSlice';
import { fetchCategoriesAsync } from '../../store/categorySlice';
import ProductCard from '../ProductPage/ProductCard';
import { ChevronDown, Search, Filter, Loader, ShoppingBag, ArrowRight, Clock, Tag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProductsPage = () => {
  const dispatch = useDispatch();
  const { products = [], loadingAllProducts: productsStatus, flashProducts = [] } = useSelector((state) => state.products);
  const { items: categories = [] } = useSelector((state) => state.categories);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedCategories, setExpandedCategories] = useState({});
  const [sortBy, setSortBy] = useState('newest');
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchProductsThunk({}));
    dispatch(fetchCategoriesAsync());
    dispatch(fetchFlashProductsThunk({ page: 1, limit: 6 }));
  }, [dispatch]);

  // Fonctions utilitaires
  const formatPrice = (priceInCents) => {
    return new Intl.NumberFormat('fr-FR').format(priceInCents / 100);
  };

  const calculateDiscount = (originalPrice, discountedPrice) => {
    if (!originalPrice || !discountedPrice) return 0;
    return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  };

  // État de chargement
  if (productsStatus === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 text-primary animate-spin" />
          <p className="text-secondary">Chargement des produits...</p>
        </div>
      </div>
    );
  }

  // Grouper les produits par catégorie
  const productsByCategory = Array.isArray(products) ? products.reduce((acc, product) => {
    const categoryId = product.category?._id || 'uncategorized';
    if (!acc[categoryId]) {
      acc[categoryId] = [];
    }
    acc[categoryId].push(product);
    return acc;
  }, {}) : {};

  // Produits sans catégorie
  const uncategorizedProducts = productsByCategory['uncategorized'] || [];

  // Filtrer et trier les produits
  const filterAndSortProducts = (products) => {
    if (!Array.isArray(products)) return [];
    
    return products
      .filter(product => 
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        switch (sortBy) {
          case 'priceAsc':
            return a.price - b.price;
          case 'priceDesc':
            return b.price - a.price;
          case 'nameAsc':
            return a.name.localeCompare(b.name);
          case 'nameDesc':
            return b.name.localeCompare(a.name);
          default:
            return new Date(b.createdAt) - new Date(a.createdAt);
        }
      });
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  // Vérifier s'il y a des produits à afficher
  const hasProducts = Array.isArray(products) && products.length > 0;
  const filteredProducts = filterAndSortProducts(products);
  const hasFilteredProducts = filteredProducts.length > 0;

  const bannerStyle = {
    backgroundImage: `linear-gradient(to right, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0.6)), url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1920&auto=format&fit=crop')`,
    backgroundPosition: 'center',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat'
  };

  if (!hasProducts) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="relative h-[500px] flex items-center" style={bannerStyle}>
          <div className="container mx-auto px-4">
            <div className="max-w-2xl">
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-bold mb-6 text-white leading-tight"
              >
                Découvrez Notre <span className="text-primary">Collection</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-gray-200 mb-8"
              >
                Des produits soigneusement sélectionnés pour votre plus grand plaisir
              </motion.p>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 to-transparent" />
        </div>

        <div className="container mx-auto px-4 -mt-16 relative z-10">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-2xl mx-auto">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Aucun produit disponible</h2>
            <p className="text-gray-600 mb-6">Notre catalogue est en cours de mise à jour. Revenez bientôt pour découvrir nos nouveaux produits.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-[500px] flex items-center" style={bannerStyle}>
        <div className="container mx-auto px-4">
          <div className="max-w-2xl">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl font-bold mb-6 text-white leading-tight"
            >
              Découvrez Notre <span className="text-primary">Collection</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl text-gray-200 mb-8"
            >
              Des produits soigneusement sélectionnés pour votre plus grand plaisir
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex gap-4"
            >
              <button 
                onClick={() => document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' })}
                className="bg-primary text-white px-8 py-3 rounded-lg hover:bg-primary/90 transition-colors inline-flex items-center gap-2 group"
              >
                Explorer
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="bg-white/10 backdrop-blur-sm text-white px-8 py-3 rounded-lg hover:bg-white/20 transition-colors">
                En savoir plus
              </button>
            </motion.div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-gray-50 to-transparent" />
      </div>

      <div id="products-section" className="container mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Rechercher un produit..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-primary/20 rounded-lg focus:border-primary focus:outline-none transition-colors"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 border-2 border-primary/20 rounded-lg focus:border-primary focus:outline-none cursor-pointer bg-white"
            >
              <option value="newest">Plus récents</option>
              <option value="priceAsc">Prix croissant</option>
              <option value="priceDesc">Prix décroissant</option>
              <option value="nameAsc">Nom A-Z</option>
              <option value="nameDesc">Nom Z-A</option>
            </select>
          </div>
        </div>

        {/* Section Ventes Flash - Version simplifiée */}
        <div className="mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Ventes Flash</h2>
            <p className="text-gray-600">Découvrez nos offres spéciales à durée limitée</p>
          </div>
          
          {flashProducts && flashProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {flashProducts.slice(0, 8).map((product) => (
                <motion.div
                  key={product._id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <p className="text-gray-500">Aucun produit flash disponible pour le moment.</p>
            </div>
          )}
        </div>

        {/* Message si aucun résultat après filtrage */}
        {!hasFilteredProducts && (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center mb-8">
            <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Aucun produit trouvé</h2>
            <p className="text-gray-600">Essayez de modifier vos critères de recherche</p>
          </div>
        )}

        {/* Contenu principal */}
        <div className="space-y-8">
          {/* Produits par catégorie */}
          {categories.map((category) => {
            const categoryProducts = productsByCategory[category._id] || [];
            const filteredCategoryProducts = filterAndSortProducts(categoryProducts);
            
            if (filteredCategoryProducts.length === 0) return null;

            return (
              <div key={category._id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                {/* En-tête de catégorie */}
                <div className="flex items-center justify-between p-6 border-b">
                  <div className="flex items-center space-x-4">
                    <h2 className="text-xl font-bold text-gray-900">{category.name}</h2>
                    <span className="text-sm text-gray-500">
                      ({filteredCategoryProducts.length} produits)
                    </span>
                  </div>
                  <button
                    onClick={() => toggleCategory(category._id)}
                    className="text-gray-400 hover:text-primary transition-colors"
                  >
                    <motion.div
                      animate={{ rotate: expandedCategories[category._id] ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ChevronDown />
                    </motion.div>
                  </button>
                </div>

                {/* Grille de produits */}
                <AnimatePresence>
                  {(!expandedCategories[category._id] || expandedCategories[category._id]) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-6"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredCategoryProducts.map((product) => (
                          <motion.div
                            key={product._id}
                            layout
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                          >
                            <ProductCard product={product} />
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {/* Produits sans catégorie */}
          {uncategorizedProducts.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b">
                <div className="flex items-center space-x-4">
                  <h2 className="text-xl font-bold text-gray-900">Autres Produits</h2>
                  <span className="text-sm text-gray-500">
                    ({uncategorizedProducts.length} produits)
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filterAndSortProducts(uncategorizedProducts).map((product) => (
                    <motion.div
                      key={product._id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductsPage; 