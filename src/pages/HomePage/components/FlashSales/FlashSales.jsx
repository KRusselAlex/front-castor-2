import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTag, faStar, faClock, faFire, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFlashProductsThunk } from '../../../../store/productSlice';
import { useNavigate } from 'react-router-dom';

const FlashSales = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { flashProducts = [], loadingFlashProducts, error } = useSelector((state) => state.products);
  const [timeLeft, setTimeLeft] = useState({
    hours: 12,
    minutes: 45,
    seconds: 59
  });
  
  // Vérifier les doublons et assurez-vous que nous avons une liste unique
  const uniqueFlashProducts = Array.isArray(flashProducts) ? 
    flashProducts.filter((product, index, self) => 
      index === self.findIndex(p => p._id === product._id)
    ) : [];

  // Détermine si l'animation de défilement doit être appliquée (4 produits ou plus)
  const shouldAnimate = uniqueFlashProducts.length >= 4;
  
  // Nombre de cartes visibles à l'écran à la fois (ajustez selon la taille de vos cartes)
  const visibleCards = 4;
  
  // Créer une version dupliquée des produits pour un défilement continu
  const productsForScroll = shouldAnimate 
    ? [...uniqueFlashProducts, ...uniqueFlashProducts.slice(0, visibleCards)]
    : uniqueFlashProducts;

  useEffect(() => {
    // Charger les produits flash depuis l'API
    dispatch(fetchFlashProductsThunk({ page: 1, limit: 10 }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);
  
  // Effet pour la gestion du défilement infini
  useEffect(() => {
    if (shouldAnimate) {
      const setupInfiniteScroll = () => {
        const container = document.querySelector('.flash-sales-scroll');
        if (!container) return;
        
        // Fonction qui remet le défilement au début de manière transparente
        const resetScroll = () => {
          // La largeur d'un produit + sa marge
          const itemWidth = 320; 
          
          // Point de réinitialisation - après que le nombre de produits originaux ait défilé
          const resetPoint = -(itemWidth * uniqueFlashProducts.length);
          
          // Vérifie si l'élément a dépassé le point de réinitialisation
          const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
              // Si le dernier produit original est passé, on revient au début
              if (!entry.isIntersecting) {
                container.style.transition = 'none';
                container.style.transform = 'translateX(0)';
                
                // Relancer l'animation après une courte pause
                setTimeout(() => {
                  container.style.transition = 'transform 40s linear';
                  container.style.transform = `translateX(${resetPoint}px)`;
                }, 50);
              }
            });
          }, { threshold: 0 });
          
          // Observer le dernier produit de la séquence originale
          const resetMarker = document.querySelector('.reset-scroll-marker');
          if (resetMarker) {
            observer.observe(resetMarker);
          }
        };
        
        // Configurer le défilement infini
        container.addEventListener('animationiteration', resetScroll);
        
        return () => {
          container.removeEventListener('animationiteration', resetScroll);
        };
      };
      
      // Délai pour s'assurer que le DOM est prêt
      const timerId = setTimeout(setupInfiniteScroll, 1000);
      return () => clearTimeout(timerId);
    }
  }, [shouldAnimate, uniqueFlashProducts.length]);

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const handleProductClick = (productId) => {
    navigate(`/products/${productId}`);
  };

  const handleSeeAllClick = () => {
    navigate('/products?flash=true');
  };

  // Formater les prix correctement (les prix sont déjà en francs CFA dans la base de données)
  const formatPrice = (priceInFrancs) => {
    return new Intl.NumberFormat('fr-FR').format(priceInFrancs);
  };

  // Calculer le pourcentage de réduction
  const calculateDiscount = (originalPrice, discountedPrice) => {
    if (!originalPrice || !discountedPrice) return 0;
    return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  };

  // Ne pas afficher la section si aucun produit flash n'est disponible et que le chargement est terminé
  if (!loadingFlashProducts && uniqueFlashProducts.length === 0) {
    return null;
  }

  return (
    <motion.section
      id="flash-sale"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="mb-16   rounded-lg shadow-sm"
    >
      <div className="bg-white  p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity
            }}
            className="bg-primary p-2 rounded-lg"
          >
            <FontAwesomeIcon icon={faFire} className="text-2xl text-white" />
          </motion.div>
          <div>
            <h2 className="text-2xl font-bold bg-gradient-brown bg-clip-text text-transparent">Ventes Flash</h2>
            <p className="text-sm text-gray-600">Offres limitées, prix imbattables</p>
          </div>
        </div>
        <div className="flex gap-3">
          {[
            { value: timeLeft.hours, label: "h" },
            { value: timeLeft.minutes, label: "m" },
            { value: timeLeft.seconds, label: "s" }
          ].map((time, index) => (
            <div key={index} className="text-center">
              <motion.div
                className="bg-[#FFF8DC] rounded-lg px-3 py-1 border border-primary/20"
                animate={{
                  scale: time.value === 0 ? [1, 1.1, 1] : 1
                }}
                transition={{ duration: 0.3 }}
              >
                <span className="font-mono text-xl text-primary font-bold">
                  {String(time.value).padStart(2, '0')}
                </span>
                <span className="text-primary/80 text-sm ml-1">{time.label}</span>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-md  p-6  ">
        <div className="relative">
          {/* Flèches de navigation - affichées uniquement s'il y a plus de 3 produits */}
          {uniqueFlashProducts.length > 3 && (
            <>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-secondary hover:text-primary transition-colors"
                onClick={() => {
                  const container = document.querySelector('.flash-sales-scroll');
                  
                  // Pause l'animation existante
                  container.style.animationPlayState = 'paused';
                  
                  // Obtient la position actuelle
                  const currentTransform = getComputedStyle(container).transform;
                  const matrix = new DOMMatrix(currentTransform);
                  const currentX = matrix.m41;
                  
                  // Déplacement manuel
                  container.style.animation = 'none';
                  container.style.transition = 'transform 0.5s ease';
                  const newX = Math.min(0, currentX + 320);
                  container.style.transform = `translateX(${newX}px)`;
                  
                  // Redémarre l'animation après un délai
                  setTimeout(() => {
                    container.style.transition = '';
                    container.style.animation = '';
                    container.style.animationName = 'flashSalesScrollGroup';
                    container.style.animationDuration = '40s';
                    container.style.animationTimingFunction = 'linear';
                    container.style.animationIterationCount = 'infinite';
                    container.style.animationPlayState = 'running';
                  }, 500);
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-secondary hover:text-primary transition-colors"
                onClick={() => {
                  const container = document.querySelector('.flash-sales-scroll');
                  
                  container.style.animationPlayState = 'paused';
                  
                  const currentTransform = getComputedStyle(container).transform;
                  const matrix = new DOMMatrix(currentTransform);
                  const currentX = matrix.m41;
                  
                  container.style.animation = 'none';
                  container.style.transition = 'transform 0.5s ease';
                  const newX = Math.max(-(uniqueFlashProducts.length * 320), currentX - 320);
                  container.style.transform = `translateX(${newX}px)`;
                  
                  setTimeout(() => {
                    container.style.transition = '';
                    container.style.animation = '';
                    container.style.animationName = 'flashSalesScrollGroup';
                    container.style.animationDuration = '40s';
                    container.style.animationTimingFunction = 'linear';
                    container.style.animationIterationCount = 'infinite';
                    container.style.animationPlayState = 'running';
                  }, 500);
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </motion.button>
            </>
          )}

          <div className="flash-sales-container overflow-hidden relative">
            <style>
              {`
                /* Animation par groupe au lieu d'attendre tout le défliement */
                @keyframes flashSalesScrollGroup {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(${-(visibleCards * 320)}px); }
                }
                
                .flash-sales-scroll {
                  ${shouldAnimate ? 'animation: flashSalesScrollGroup 40s linear infinite;' : ''}
                  display: flex;
                  width: fit-content;
                  ${!shouldAnimate ? 'justify-content: center;' : ''}
                }
                .flash-sales-scroll:hover {
                  animation-play-state: paused;
                }
                .product-card {
                  width: 300px;
                  flex-shrink: 0;
                  margin-right: 20px;
                }
                /* Si moins de 4 produits, centrer les cartes */
                ${!shouldAnimate ? `
                  .flash-sales-container {
                    display: flex;
                    justify-content: start;
                  }
                ` : ''}
                /* Assurer que le bouton soit toujours centré indépendamment */
                .see-all-button-container {
                  display: flex;
                  justify-content: center;
                  width: 100%; 
                  margin-top: 1.5rem;
                }
              `}
            </style>

            {loadingFlashProducts ? (
              <div className="flex justify-center items-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : error ? (
              <div className="text-center py-8 text-red-500">
                Une erreur est survenue lors du chargement des produits flash.
              </div>
            ) : (
              <div className="pb-8">
                <motion.div
                  className="flash-sales-scroll py-4"
                  drag={shouldAnimate ? "x" : false}
                  dragConstraints={shouldAnimate ? { left: -1920, right: 0 } : {}}
                  dragElastic={0.2}
                  onDrag={(e, info) => {
                    if (shouldAnimate) {
                      e.currentTarget.style.animationPlayState = 'paused';
                    }
                  }}
                  onDragEnd={(e, info) => {
                    if (shouldAnimate) {
                      setTimeout(() => {
                        e.currentTarget.style.animationPlayState = 'running';
                      }, 1000);
                    }
                  }}
                >
                  {/* Produits flash avec duplication pour le scroll continu */}
                  {productsForScroll.map((product, index) => (
                    <motion.div
                      key={`product-${product._id}-${index}`}
                      whileHover={{ y: -10 }}
                      className={`product-card group cursor-pointer bg-white rounded-xl shadow-md overflow-hidden border border-[#FFF8DC] ${index === uniqueFlashProducts.length - 1 ? 'reset-scroll-marker' : ''}`}
                      onClick={() => handleProductClick(product._id)}
                    >
                      <div className="relative rounded-xl overflow-hidden">
                        <div className="aspect-square bg-gray-100 group-hover:scale-105 transition-transform duration-500">
                          {product.images && product.images[0] ? (
                            <img 
                              src={product.images[0]} 
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse" />
                          )}
                        </div>
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="absolute top-3 left-3 bg-primary text-white text-sm font-bold py-1 px-3 rounded-full flex items-center gap-1"
                        >
                          <FontAwesomeIcon icon={faTag} className="text-xs" />
                          -{calculateDiscount(product.price, product.discounted_price)}%
                        </motion.div>
                      </div>

                      <div className="p-4">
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

                        <h3 className="font-medium text-gray-900 transition-all duration-300 group-hover:text-primary/80 line-clamp-2 mb-2">
                          {product.name}
                        </h3>

                        <div className="mt-2 flex items-baseline gap-2">
                          {product.discounted_price ? (
                            <>
                              <span className="text-lg font-bold bg-gradient-brown bg-clip-text text-transparent">
                                {formatPrice(product.discounted_price)} XAF
                              </span>
                              <span className="text-sm font-bold text-gray-400 line-through">
                                {formatPrice(product.price)} XAF
                              </span>
                            </>
                          ) : (
                            <span className="text-lg font-bold bg-gradient-brown bg-clip-text text-transparent">
                              {formatPrice(product.price)} XAF
                            </span>
                          )}
                        </div>

                        <div className="mt-3">
                          <div className="h-2 bg-[#FFF8DC] rounded-full overflow-hidden">
                            <motion.div 
                              className="h-full bg-primary rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${product.stock_percentage || 70}%` }}
                              transition={{ duration: 1, delay: index * 0.2 }}
                            />
                          </div>
                          <div className="flex justify-between items-center mt-1">
                            <p className="text-xs text-gray-500">
                              Stock restant : {product.stock_percentage || 70}%
                            </p>
                            <motion.div
                              animate={{
                                scale: [1, 1.2, 1],
                                opacity: [1, 0.8, 1]
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity
                              }}
                              className="flex items-center gap-1 text-xs text-primary"
                            >
                              <FontAwesomeIcon icon={faClock} className="text-xs" />
                              Offre limitée
                            </motion.div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            )}
          </div>
          
          {/* Bouton "Voir tous les produits flash" toujours centré */}
          <div className="see-all-button-container">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-white bg-gradient-brown bg-clip-text text-transparent py-2 px-6 rounded-full flex items-center gap-2 shadow-lg hover:shadow-xl transition-shadow"
              onClick={handleSeeAllClick}
            >
              <span>Voir tous les produits flash</span>
              <FontAwesomeIcon icon={faArrowRight} />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default FlashSales; 