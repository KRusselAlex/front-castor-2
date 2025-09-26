import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faTag, faCheckCircle } from '@fortawesome/free-solid-svg-icons';

const ProductCard = ({ product, formatPrice }) => {
  const navigate = useNavigate();
  const defaultImage = "/images/placeholder-150.png";
  const productImage = product?.images?.[0] || defaultImage;
  
  // Vérifier que le produit est correctement défini
  if (!product) {
    return null;
  }
  
  // Calculer le pourcentage de réduction
  const calculateDiscount = () => {
    if (!product.price || !product.discounted_price) return 0;
    return Math.round(((product.price - product.discounted_price) / product.price) * 100);
  };
  
  const discount = calculateDiscount();

  // Utiliser la fonction formatPrice si elle est fournie, sinon utiliser un formatage par défaut
  const formatPriceDisplay = (priceInFrancs) => {
    if (!priceInFrancs) return "0"; // Gérer le cas où le prix est nul
    
    if (formatPrice) {
      return formatPrice(priceInFrancs);
    }
    return new Intl.NumberFormat('fr-FR').format(priceInFrancs); // Prix déjà en francs CFA
  };

  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="group cursor-pointer bg-white rounded-xl shadow-sm overflow-hidden h-full flex flex-col"
      onClick={() => navigate(`/products/${product._id}`)}
    >
      <div className="relative rounded-xl overflow-hidden">
        <div className="aspect-square">
          <img
            src={productImage}
            alt={product.name || "Produit"}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "https://dummyimage.com/600x400/d9d9d9/555555";
            }}
          />
        </div>
        
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {discount > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-gradient-brown text-white text-sm font-bold py-1 px-3 rounded-full flex items-center gap-1"
            >
              <FontAwesomeIcon icon={faTag} className="text-xs" />
              -{discount}%
            </motion.div>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex items-center space-x-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <FontAwesomeIcon 
                icon={faStar} 
                className={i < (product.rating || 4) ? "text-yellow-400" : "text-gray-300"} 
                size="xs" 
              />
            </motion.div>
          ))}
        </div>

        <h3 className="font-medium text-gray-800 transition-all duration-300 group-hover:bg-gradient-brown-reverse group-hover:bg-clip-text group-hover:text-transparent line-clamp-1 mb-1 overflow-hidden text-ellipsis">
          {product.name || "Produit sans nom"}
        </h3>

        <div className="">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold bg-gradient-brown bg-clip-text text-transparent">
              {formatPriceDisplay(product.discounted_price || product.price)} XAF
            </span>
            {product.discounted_price && product.discounted_price < product.price && (
              <span className="text-sm text-gray-400 line-through">
                {formatPriceDisplay(product.price)} XAF
              </span>
            )}
          </div>

          <div className="mt-3 flex justify-between items-center">
            <div className="flex items-center gap-1 text-xs">
              {product.status === "approved" ? (
                <div className="flex items-center gap-1 text-green-500">
                  <FontAwesomeIcon icon={faCheckCircle} className="text-xs" />
                  <span>Vérifié</span>
                </div>
              ) : (
                <div className="text-gray-500">En attente</div>
              )}
            </div>
            <span className="text-xs text-gray-500">
              {product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'Date non disponible'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
