import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';


function formatCategories(storeCategories = []) {
  const categoriesWithProducts = storeCategories.filter(cat => cat.productsCount > 0);
  
  return categoriesWithProducts.slice(0, 6).map(cat => ({
    ...cat,
    _id: cat._id || cat.id,
    icon: '📦',
    color: 'from-secondary to-primary',
    productsCount: cat.productsCount || 0,
    subcategories: cat.subcategories || []
  }));
}

const CategorySection = memo(() => {
  const navigate = useNavigate();
  
  const storeCategories = useSelector((state) => state.categories.items || []);
  
  const categories = storeCategories.length > 0 ? formatCategories(storeCategories) : [];
  
  const navigateToCategory = (category) => {
    if (category._id === 'all') {
      navigate('/categories');
      return;
    }
    
    // Rediriger vers la page de catégorie avec les paramètres pour inclure les sous-catégories
    navigate(`/category/${category._id}`, { 
      state: { 
        category,
        includeSubcategories: true,
        subcategories: category.subcategories 
      }
    });
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (categories.length === 0) {
    return null;
  }

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="mb-12"
    >
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-3">
          Catégories Populaires
          <motion.span
            animate={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-2xl"
          >
            🌟
          </motion.span>
        </h2>
      </div>

      <div className="relative">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-secondary hover:text-primary transition-colors"
          onClick={() => {
            const container = document.querySelector('.categories-container');
            container.scrollBy({ left: -300, behavior: 'smooth' });
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </motion.button>

        <div className="categories-container overflow-x-auto scrollbar-hide -mx-4 px-4">
          <div className="flex gap-4 py-4">
            {categories.map((cat, index) => (
              <motion.div
                key={cat._id}
                whileHover={{ y: -10 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group cursor-pointer flex-shrink-0"
                onClick={() => navigateToCategory(cat)}
              >
                <div className="relative rounded-2xl w-[220px] sm:w-[260px] aspect-[4/3] flex flex-col items-center justify-center shadow-lg group-hover:shadow-xl transition-all overflow-hidden">
               
                  <div className="absolute inset-0">
                    <div className={`w-full h-full bg-gradient-to-br ${cat.color} transform group-hover:scale-105 transition-transform duration-700`} />
              
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle,_transparent_20%,_#ffffff_20%,_#ffffff_80%,_transparent_80%,_transparent),radial-gradient(circle,_#000000_20%,_transparent_20%)] bg-[length:10px_10px]" />
                  </div>
                  
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-medium shadow-md">
                    {cat.productsCount} produits
                  </div>
                  
                  {cat.subcategories && cat.subcategories.length > 0 && (
                    <div className="absolute top-3 left-3 bg-primary/90 text-white px-2 py-1 rounded-full text-xs font-medium shadow-md">
                      {cat.subcategories.length} sous-catégorie{cat.subcategories.length > 1 ? 's' : ''}
                    </div>
                  )}
                  
                  <div className="relative z-10 p-6 flex flex-col items-center h-full justify-between">
                    <motion.div
                      whileHover={{ scale: 1.2, rotate: [0, -5, 5, 0] }}
                      transition={{ duration: 0.3 }}
                      className="text-5xl mb-auto"
                    >
                      {cat.icon}
                    </motion.div>
                    
                    <div className="text-center mt-auto">
                      <h3 className="font-bold text-white text-xl mb-2 group-hover:scale-110 transition-transform">
                        {cat.name}
                      </h3>
                      
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white/20 backdrop-blur-sm border border-white/30 px-4 py-2 rounded-full group-hover:bg-primary/90 transition-colors duration-300"
                      >
                        <span className="text-white text-sm font-medium flex items-center gap-2">
                          Explorer
                          <motion.span
                            animate={{ x: [0, 5, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                          >
                            <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
                          </motion.span>
                        </span>
                      </motion.div>
                    </div>
                  </div>
                  
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-secondary transform scale-x-0 group-hover:scale-x-100 transition-all duration-500"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-secondary hover:text-primary transition-colors"
          onClick={() => {
            const container = document.querySelector('.categories-container');
            container.scrollBy({ left: 300, behavior: 'smooth' });
          }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </motion.button>
      </div>
      {/* <div className="mt-6 grid grid-cols-2 gap-3 sm:hidden">
        {categories.slice(0, 4).map((cat, index) => (
          <motion.div
            key={`mobile-${cat._id}`}
            whileTap={{ scale: 0.95 }}
            className="bg-white rounded-xl shadow-md p-3 flex flex-col items-center cursor-pointer"
            onClick={() => navigateToCategory(cat)}
          >
            <div className={`text-3xl mb-2 bg-gradient-to-br ${cat.color} w-12 h-12 rounded-full flex items-center justify-center`}>
              {cat.icon}
            </div>
            <p className="font-medium text-sm text-center">{cat.name}</p>
            {cat.subcategories && cat.subcategories.length > 0 && (
              <span className="text-xs text-primary mt-1">
                {cat.subcategories.length} sous-catégorie{cat.subcategories.length > 1 ? 's' : ''}
              </span>
            )}
          </motion.div>
        ))}
      </div> */}
      
      <div className="mt-4 text-center sm:hidden">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-white shadow-md px-5 py-2 rounded-full text-primary font-medium border border-primary/20"
          onClick={() => navigateToCategory({ _id: 'all' })}
        >
          Voir toutes les catégories
        </motion.button>
      </div>
    </motion.section>
  );
});

export default CategorySection; 