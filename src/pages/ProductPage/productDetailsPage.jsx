import React, { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchProductByIdThunk, fetchFlashProductsThunk } from "../../store/productSlice";
import { useParams, useNavigate } from "react-router-dom";
import "./ProductStyle.css";
import ProductImageZoom from "./ProductImageZoom";
import { cartThunks } from "../../store/cartSlice";
import { fetchCategoriesAsync } from "../../store/categorySlice";
import ProductCard from "./ProductCard";
import { Star, ShoppingCart, Share2, Minus, Plus, CreditCard, Clock, Tag } from "lucide-react";
import ProductList from "./ProductList";
import ModalAuth from "../../components/auth/ModalAuth";
import { toast } from "react-toastify";

const TabButton = ({ isActive, onClick, label }) => (
  <button
    onClick={onClick}
    className={`py-4 px-6 text-sm font-medium relative ${
      isActive
        ? "text-primary"
        : "text-gray-500 hover:text-primary"
      }`}
  >
    {label}
    {isActive && (
      <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary"></div>
    )}
  </button>
);

const FeatureBlock = ({ icon, title, description }) => (
  <div className="flex items-start gap-3 p-4 bg-white rounded-lg border hover:border-primary/50 transition-colors">
    <div className="text-2xl">{icon}</div>
    <div>
      <p className="font-medium text-gray-900">{title}</p>
    <p className="text-sm text-gray-500">{description}</p>
    </div>
  </div>
);

const ProductPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Sélecteurs mémorisés pour éviter les re-renders
  const productSelector = useMemo(() => (state) => state.products.selectedProduct, []);
  const loadingSelector = useMemo(() => (state) => state.products.loadingSingleProduct, []);
  const errorSelector = useMemo(() => (state) => state.products.error, []);
  const flashProductsSelector = useMemo(() => (state) => state.products.flashProducts || [], []);
  const categoriesSelector = useMemo(() => (state) => state.categories.items || [], []);
  const productsSelector = useMemo(() => (state) => state.products.items || [], []);
  const userIdSelector = useMemo(() => (state) => state.auth.user?._id, []);

  const product = useSelector(productSelector);
  const loading = useSelector(loadingSelector);
  const error = useSelector(errorSelector);
  const flashProducts = useSelector(flashProductsSelector);
  const categories = useSelector(categoriesSelector);
  const products = useSelector(productsSelector);
  const userId = useSelector(userIdSelector);
  
  const similarProducts = useMemo(() => {
    if (!product || !product.categories) return [];
    return products.filter((item) => item.categories[0] === product.categories[0]).slice(0, 4);
  }, [product, products]);
  const [activeTab, setActiveTab] = useState("description");
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("Gray");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Fonction pour formater les prix (diviser par 100 car stockés en centimes)
  const formatPriceDisplay = (priceInFrancs) => {
    if (!priceInFrancs) return "0";
    return new Intl.NumberFormat('fr-FR').format(priceInFrancs); // Prix déjà en francs CFA
  };

  useEffect(() => {
    if (!product || product._id !== id) {
      dispatch(fetchProductByIdThunk(id));
    }
  }, [dispatch, id, product]);

  useEffect(() => {
    if (product?.images?.length) {
      setSelectedImage(product.images[0]);
    }
  }, [product]);

  useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  // Charger les produits flash
  useEffect(() => {
    dispatch(fetchFlashProductsThunk({ page: 1, limit: 4 }));
  }, [dispatch]);

  // Vérifier s'il y a une intention d'achat en attente après connexion
  useEffect(() => {
    if (userId) {
      const pendingCartItem = localStorage.getItem('pendingCartItem');
      if (pendingCartItem) {
        try {
          const item = JSON.parse(pendingCartItem);
          // Vérifier que l'intention n'est pas trop ancienne (24h)
          const isExpired = Date.now() - item.timestamp > 24 * 60 * 60 * 1000;
          
          if (!isExpired) {
            // Ajouter au panier
            const data = {
              userId,
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.unitPrice
            };
            
            // Notification de chargement
            const loadingToast = toast.loading("Ajout automatique au panier...", {
              position: "top-right"
            });
            
            dispatch(cartThunks.addToCartAsync(data))
              .then((result) => {
                if (result.meta.requestStatus === 'fulfilled') {
                  toast.dismiss(loadingToast);
                  toast.success(`Produit ajouté au panier ! Quantité: ${item.quantity}`, {
                    icon: "🛒",
                    position: "top-right",
                    autoClose: 3000
                  });
                  
                  // Si c'était un achat immédiat, rediriger vers le checkout
                  if (item.buyNow) {
                    navigate('/checkout');
                  }
                } else {
                  toast.dismiss(loadingToast);
                  toast.error("Erreur lors de l'ajout automatique au panier", {
                    icon: "❌",
                    position: "top-right",
                    autoClose: 3000
                  });
                }
                
                // Nettoyer l'intention d'achat
                localStorage.removeItem('pendingCartItem');
              })
              .catch((error) => {
                toast.dismiss(loadingToast);
                toast.error("Erreur lors de l'ajout automatique au panier", {
                  icon: "❌",
                  position: "top-right",
                  autoClose: 3000
                });
                
                // Nettoyer l'intention d'achat
                localStorage.removeItem('pendingCartItem');
              });
          } else {
            // Nettoyer l'intention expirée
            localStorage.removeItem('pendingCartItem');
            
            // Notification d'information
            toast.info("Votre intention d'achat a expiré. Veuillez sélectionner à nouveau le produit.", {
              icon: "⏰",
              position: "top-center",
              autoClose: 5000
            });
          }
        } catch (error) {
          console.error('Erreur lors de la récupération de l\'intention d\'achat:', error);
          localStorage.removeItem('pendingCartItem');
          
          // Notification d'erreur
          toast.error("Erreur lors de la récupération de votre intention d'achat. Veuillez réessayer.", {
            icon: "❌",
            position: "top-center",
            autoClose: 5000
          });
        }
      }
    }
  }, [userId, dispatch, navigate]);

  // Fonctions utilitaires
  const formatPrice = (priceInCents) => {
    return new Intl.NumberFormat('fr-FR').format(priceInCents / 100);
  };

  const calculateDiscount = (originalPrice, discountedPrice) => {
    if (!originalPrice || !discountedPrice) return 0;
    return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="mt-4 text-gray-600">Chargement du produit...</p>
      </div>
    </div>
  );

  if (error) {
    console.error('Erreur détaillée:', error);
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-600">
        <div className="text-xl font-semibold mb-2">Une erreur est survenue</div>
        <p className="text-gray-500">{typeof error === 'string' ? error : 'Erreur lors du chargement du produit'}</p>
        <button 
          onClick={() => navigate(-1)} 
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Retour
        </button>
      </div>
    );
  }

  if (!product) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-600">
      <div className="text-xl font-semibold mb-2">Produit non trouvé</div>
      <p className="text-gray-500">Le produit que vous recherchez n'existe pas ou a été supprimé.</p>
      <button 
        onClick={() => navigate(-1)} 
        className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
      >
        Retour
      </button>
    </div>
  );

  const totalStock = 100;
  const stockRemaining = totalStock - product.priority;
  const stockPercentage = (stockRemaining / totalStock) * 100;

  const featureData = [
    {
      icon: "📦",
      title: "Livraison Gratuite",
      description: "Pour toute commande supérieure à 50€",
    },
    { 
      icon: "💰", 
      title: "Prix Garanti", 
      description: "Meilleur prix du marché" 
    },
    { 
      icon: "🔄", 
      title: "Retour Gratuit", 
      description: "30 jours pour changer d'avis" 
    },
    {
      icon: "🎁",
      title: "Cadeau Offerte",
      description: "À chaque commande",
    },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "description":
        return <p className="text-gray-700">{product.description}</p>;
      case "reviews":
        return (
          <div>
            <h4 className="font-semibold">Avis Clients</h4>
            <p className="text-gray-700">
              Aucun avis pour le moment. Soyez le premier à donner votre avis !
            </p>
          </div>
        );
      case "shipping":
        return (
          <div>
            <h4 className="font-semibold">Livraison & Retours</h4>
            <p className="text-gray-700">
              Livraison gratuite pour les commandes supérieures à 50€. Retours acceptés sous 30 jours.
            </p>
          </div>
        );
      case "custom":
        return (
          <div>
            <h4 className="font-semibold">Informations Personnalisées</h4>
            <p className="text-gray-700">
              Des détails supplémentaires sur le produit ou des FAQ peuvent être ajoutés ici.
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  const isClothingCategory = () => {
    if (!product.categories || !categories) return false;
    const category = categories.find((cat) => cat._id === product.categories[0]);
    return category?.name === "Vêtements" || category?.name === "Chaussures";
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `Découvrez ${product.name} sur Le Castor`,
          url: window.location.href,
        });
      } catch (error) {
    
      }
    } else {
      // Fallback pour les navigateurs qui ne supportent pas l'API Web Share
      navigator.clipboard.writeText(window.location.href);
      // Vous pouvez ajouter ici une notification de succès
    }
  };

  // Fonction pour gérer l'ajout au panier
  const handleAddToCart = () => {
    if (!userId) {
      // Sauvegarder l'intention d'achat pour plus tard
      const pendingCartItem = {
        productId: product._id,
        variantId: product.variantId || null,
        quantity: quantity,
        unitPrice: product.discounted_price && product.discounted_price < product.price ? product.discounted_price : product.price,
        timestamp: Date.now()
      };
      localStorage.setItem('pendingCartItem', JSON.stringify(pendingCartItem));
      
      // Notification d'information
      toast.info("Connectez-vous pour ajouter ce produit à votre panier", {
        icon: "🔐",
        position: "top-center",
        autoClose: 4000
      });
      
      // Afficher le modal d'authentification
      setShowAuthModal(true);
      return;
    }

    // Si l'utilisateur est connecté, ajouter au panier normalement
    const data = {
      userId,
      productId: product._id,
      variantId: product.variantId || null,
      quantity: quantity,
      unitPrice: product.discounted_price && product.discounted_price < product.price ? product.discounted_price : product.price
    };
    
    // Notification de chargement
    const loadingToast = toast.loading("Ajout au panier en cours...", {
      position: "top-right"
    });
    
    dispatch(cartThunks.addToCartAsync(data))
      .then((result) => {
        if (result.meta.requestStatus === 'fulfilled') {
          toast.dismiss(loadingToast);
          toast.success(`Produit ajouté au panier ! Quantité: ${quantity}`, {
            icon: "🛒",
            position: "top-right",
            autoClose: 3000
          });
        } else {
          toast.dismiss(loadingToast);
          toast.error("Erreur lors de l'ajout au panier", {
            icon: "❌",
            position: "top-right",
            autoClose: 3000
          });
        }
      })
      .catch((error) => {
        toast.dismiss(loadingToast);
        toast.error("Erreur lors de l'ajout au panier", {
          icon: "❌",
          position: "top-right",
          autoClose: 3000
        });
      });
  };

  // Fonction pour gérer l'achat immédiat
  const handleBuyNow = () => {
    if (!userId) {
      // Sauvegarder l'intention d'achat pour plus tard
      const pendingCartItem = {
        productId: product._id,
        variantId: product.variantId || null,
        quantity: quantity,
        unitPrice: product.discounted_price && product.discounted_price < product.price ? product.discounted_price : product.price,
        timestamp: Date.now(),
        buyNow: true
      };
      localStorage.setItem('pendingCartItem', JSON.stringify(pendingCartItem));
      
      // Notification d'information
      toast.info("Connectez-vous pour finaliser votre achat", {
        icon: "💳",
        position: "top-center",
        autoClose: 4000
      });
      
      // Afficher le modal d'authentification
      setShowAuthModal(true);
      return;
    }

    // Si l'utilisateur est connecté, ajouter au panier et aller au checkout
    const data = {
      userId,
      productId: product._id,
      variantId: product.variantId || null,
      quantity: quantity,
      unitPrice: product.discounted_price && product.discounted_price < product.price ? product.discounted_price : product.price
    };
    
    // Notification de chargement
    const loadingToast = toast.loading("Préparation de votre commande...", {
      position: "top-right"
    });
    
    dispatch(cartThunks.addToCartAsync(data))
      .then((result) => {
        if (result.meta.requestStatus === 'fulfilled') {
          toast.dismiss(loadingToast);
          toast.success("Produit ajouté au panier ! Chargement des données...", {
            icon: "🚀",
            position: "top-right",
            autoClose: 2000
          });
          
          // Attendre que le panier soit complètement chargé avant de rediriger
          setTimeout(() => {
            navigate('/checkout');
          }, 500); // Délai de 500ms pour permettre le chargement des données
        } else {
          toast.dismiss(loadingToast);
          toast.error("Erreur lors de la préparation de votre commande", {
            icon: "❌",
            position: "top-right",
            autoClose: 3000
          });
        }
      })
      .catch((error) => {
        toast.dismiss(loadingToast);
        toast.error("Erreur lors de la préparation de votre commande", {
          icon: "❌",
          position: "top-right",
          autoClose: 3000
        });
      });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-8">
          <span>Accueil</span>
          <span className="mx-2">/</span>
          <span>Produits</span>
          <span className="mx-2">/</span>
          <span className="text-gray-900">{product.name}</span>
        </div>

      {/* Main Product Section */}
        <div className="flex flex-col lg:flex-row gap-12">
        {/* Product Images */}
          <div className="w-full lg:w-1/2">
            <div className="sticky top-8">
              <div className="bg-white rounded-lg overflow-hidden border shadow-sm hover:shadow-md transition-shadow">
                <div className="aspect-square">
            <ProductImageZoom src={selectedImage} alt={product.name} />
          </div>
              </div>
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2">
            {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(image)}
                    className={`flex-shrink-0 w-20 h-20 rounded-md border-2 overflow-hidden hover:shadow-md transition-shadow ${
                      selectedImage === image
                        ? "border-primary"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <img
                src={image}
                alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://dummyimage.com/600x400/d9d9d9/555555";
                }}
              />
                  </button>
            ))}
          </div>
        </div>
          </div>

        {/* Product Details */}
          <div className="w-full lg:w-1/2">
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{product.name}</h1>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
            {[...Array(5)].map((_, index) => (
                      <Star
                key={index}
                        className={`w-4 h-4 ${
                          index < 4 ? "text-yellow-400 fill-current" : "text-gray-300"
                        }`}
                      />
            ))}
          </div>
                  <span className="text-sm text-gray-500">(4.0)</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-gray-900">
                    {product.discounted_price && product.discounted_price < product.price 
                      ? `${formatPriceDisplay(product.discounted_price)} XAF` 
                      : `${formatPriceDisplay(product.price)} XAF`}
                  </span>
                  {product.discounted_price && product.discounted_price < product.price && (
                    <span className="text-lg text-gray-400 line-through">
                      {formatPriceDisplay(product.price)} XAF
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-b py-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Stock disponible</span>
                  <span className="text-sm font-medium text-primary">{stockRemaining} unités</span>
          </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
                    className="h-full bg-primary rounded-full"
              style={{ width: `${stockPercentage}%` }}
                  />
                </div>
          </div>

              {/* Size and Color Options */}
          {isClothingCategory() && (
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Taille:</p>
                    <div className="flex gap-2">
                {["M", "L", "XL"].map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                          className={`px-4 py-2 rounded-md border text-sm ${
                            selectedSize === size
                              ? "border-primary bg-primary text-white"
                              : "border-gray-200 hover:border-gray-300"
                      }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Couleur:</p>
                    <div className="flex gap-2">
              {["Gray", "Pink"].map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                          className={`px-4 py-2 rounded-md border text-sm ${
                            selectedColor === color
                              ? "border-primary bg-primary text-white"
                              : "border-gray-200 hover:border-gray-300"
                    }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
                </div>
              )}

          {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <p className="text-sm font-medium text-gray-700">Quantité:</p>
                <div className="flex items-center border rounded-lg">
              <button
                    className="p-2 hover:bg-gray-50 transition-colors"
                onClick={() => setQuantity((q) => Math.max(q - 1, 1))}
              >
                    <Minus className="w-4 h-4" />
              </button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
              <button
                    className="p-2 hover:bg-gray-50 transition-colors"
                onClick={() => setQuantity((q) => q + 1)}
              >
                    <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-primary text-white py-3 px-6 rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-5 h-5" />
            <span>Ajouter au Panier</span>
          </button>
                  <button
                    onClick={handleBuyNow}
                    className="flex-1 bg-accent text-white py-3 px-6 rounded-lg hover:bg-accent/90 transition-colors flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Acheter Maintenant</span>
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  {/* COMMENTÉ : Section Favoris désactivée */}
                  {/*
                  <button className="flex-1 p-3 border rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                    <Heart className="w-5 h-5" />
                    <span className="text-sm">Favoris</span>
                  </button>
                  */}
                  <button 
                    onClick={handleShare}
                    className="flex-1 p-3 border rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-5 h-5" />
                    <span className="text-sm">Partager</span>
          </button>
                </div>
              </div>

          {/* Feature Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {featureData.map((feature, index) => (
                <FeatureBlock key={index} {...feature} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
        <div className="mt-12">
          <nav className="flex flex-wrap justify-start border-b">
          {["description", "reviews", "shipping", "custom"].map((tab) => (
            <TabButton
              key={tab}
                label={tab.charAt(0).toUpperCase() + tab.slice(1)}
              isActive={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            />
          ))}
        </nav>
          <div className="mt-8">
            {renderTabContent()}
          </div>
      </div>

      {/* Similar Products Section */}
        <div className="mt-16">
        {similarProducts && similarProducts.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Produits Similaires</h3>
                <button className="text-sm text-primary hover:text-primary/80 transition-colors">
                  Voir tout
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {similarProducts.map((similarProduct) => (
                <ProductCard key={similarProduct._id} product={similarProduct} />
              ))}
            </div>
            </div>
        )}
      </div>

        {/* Products from Same Category */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Produits de la même catégorie</h3>
            <button className="text-sm text-primary hover:text-primary/80 transition-colors">
              Voir tout
            </button>
          </div>
          <ProductList 
            initialCategory={product.categories && product.categories.length > 0 ? product.categories[0] : null} 
            disablePagination={true}
            maxProducts={5}
          />
        </div>

        {/* Section Produits Flash - version simplifiée */}
        <div className="mt-16">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Ventes Flash</h2>
            <p className="text-gray-600">Ne manquez pas nos offres limitées dans le temps!</p>
          </div>
          
          {flashProducts && flashProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {flashProducts.slice(0, 4).map((similarProduct) => (
                <ProductCard key={similarProduct._id} product={similarProduct} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <p className="text-gray-500">Aucun produit flash disponible pour le moment.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal d'authentification */}
      {showAuthModal && (
        <ModalAuth 
          isModalOpen={showAuthModal} 
          toggleModal={() => setShowAuthModal(false)}
          context="cart"
        />
      )}
    </div>
  );
};

export default ProductPage;
