import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { CreditCard, Truck, Package, ChevronRight, ChevronLeft, Lock, MapPin, Phone, ChevronDown, CirclePlus, CircleMinus, Trash2, ArrowLeft, ArrowRight, Clock, Tag, CheckCircle, XCircle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { createOrder } from '../../services/orderService';
import { createNeeroPayment, integrateNeeroDirectly } from '../../services/neeroPaymentService';
import { clearCartAsync, updateCartItemQuantityAsync, removeFromCartAsync, fetchCart } from '../../store/cartSlice';
import { fetchFlashProductsThunk } from '../../store/productSlice';
import Loader from '../../components/Loader';
import { CheckoutPhoneInput } from '../../components/ui/CheckoutPhoneInput';
import AddressSelector from '../../components/AddressSelector';
import NeeroPayModal from '../../components/payment/NeeroPayModal';
import villesData from '../../villes_avec_quartiers.json';
import { toast } from 'react-toastify';

// Configuration des zones de livraison
const deliveryZones = {
  "Yaoundé": { zone: 1, baseCost: 1500, name: "Zone 1 - Capitale" },
  "Douala": { zone: 1, baseCost: 1500, name: "Zone 1 - Littoral" },
  "Bafoussam": { zone: 2, baseCost: 5000, name: "Zone 2 - Ouest" },
  "Bamenda": { zone: 2, baseCost: 5000, name: "Zone 2 - Nord-Ouest" },
  "Kribi": { zone: 2, baseCost: 5000, name: "Zone 2 - Sud" },
  "Kribi": { zone: 2, baseCost: 5000, name: "Zone 2 - Sud" },
  "Ebolowa": { zone: 2, baseCost: 5000, name: "Zone 2 - Sud" },
  "Bertoua": { zone: 2, baseCost: 8000, name: "Zone 2 - Est" },
  "Garoua": { zone: 3, baseCost: 12000, name: "Zone 3 - Extrême-Nord" },
  "Maroua": { zone: 3, baseCost: 12000, name: "Zone 3 - Extrême-Nord" },
  "Ngaoundéré": { zone: 3, baseCost: 12000, name: "Zone 3 - Adamaoua" },
  "Kousseri": { zone: 3, baseCost: 12000, name: "Zone 3 - Extrême-Nord" }
};

const CheckoutPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  
  // Fonction pour formater les prix (déjà en francs CFA dans la base de données)
  const formatPriceDisplay = (priceInFrancs) => {
    if (!priceInFrancs) return "0";
    return new Intl.NumberFormat('fr-FR').format(priceInFrancs);
  };

  // ✅ Nouvelle fonction pour formater les coûts de livraison (déjà en francs CFA)
  const formatDeliveryCost = (costInFrancs) => {
    if (!costInFrancs) return "0";
    return new Intl.NumberFormat('fr-FR').format(costInFrancs);
  };

  // ✅ Fonction pour formater les montants des coupons (pourrait être en centimes selon le backend)
  const formatCouponAmount = (amount) => {
    if (!amount) return "0";
    // Si le montant est très grand (> 10000), il est probablement en centimes
    if (amount > 10000) {
      return new Intl.NumberFormat('fr-FR').format(amount / 100);
    }
    // Sinon, traiter comme des francs CFA
    return new Intl.NumberFormat('fr-FR').format(amount);
  };

  // États pour le système d'étapes avec persistance
  const [currentStep, setCurrentStep] = useState(() => {
    const saved = localStorage.getItem('checkout_currentStep');
    return saved ? parseInt(saved) : 1;
  });
  const [completedSteps, setCompletedSteps] = useState(() => {
    const saved = localStorage.getItem('checkout_completedSteps');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [paymentMethod, setPaymentMethod] = useState(() => {
    const saved = localStorage.getItem('checkout_paymentMethod');
    return saved || 'card';
  });
  const [currentFlashIndex, setCurrentFlashIndex] = useState(0);
  const [orderNote, setOrderNote] = useState(() => {
    const saved = localStorage.getItem('checkout_orderNote');
    return saved || '';
  });
  const [isCommentSectionExpanded, setIsCommentSectionExpanded] = useState(false);
  const [deliveryCost, setDeliveryCost] = useState(() => {
    const saved = localStorage.getItem('checkout_deliveryCost');
    return saved ? parseFloat(saved) : 0;
  });
  
  // State pour l'adresse de livraison simplifiée avec persistance
  const [shippingAddress, setShippingAddress] = useState(() => {
    const saved = localStorage.getItem('checkout_shippingAddress');
    return saved ? JSON.parse(saved) : {
      city: '',
      district: '',
      country: 'Cameroun',
      phone: '',
      emergencyContact: ''
    };
  });
  
  // ✅ Nouvel état pour l'adresse sélectionnée depuis les adresses sauvegardées avec persistance
  const [selectedSavedAddress, setSelectedSavedAddress] = useState(() => {
    const saved = localStorage.getItem('checkout_selectedSavedAddress');
    return saved ? JSON.parse(saved) : null;
  });
  const [showAddressSelector, setShowAddressSelector] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState([]);
  
  // States pour les popovers
  const [showCityPopover, setShowCityPopover] = useState(false);
  const [showDistrictPopover, setShowDistrictPopover] = useState(false);
  const [searchCity, setSearchCity] = useState('');
  const [searchDistrict, setSearchDistrict] = useState('');
  
  const [addressTouched, setAddressTouched] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('idle'); // 'idle', 'processing', 'success', 'failed'
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [currentPaymentData, setCurrentPaymentData] = useState(null);
  const [payerPhone, setPayerPhone] = useState(() => {
    const saved = localStorage.getItem('checkout_payerPhone');
    return saved || '+237';
  });
  const [isPayerPhoneValid, setIsPayerPhoneValid] = useState(() => {
    const saved = localStorage.getItem('checkout_isPayerPhoneValid');
    return saved === 'true';
  });

  // États pour les coupons avec persistance
  const [couponCode, setCouponCode] = useState(() => {
    const saved = localStorage.getItem('checkout_couponCode');
    return saved || '';
  });
  const [appliedCoupon, setAppliedCoupon] = useState(() => {
    const saved = localStorage.getItem('checkout_appliedCoupon');
    return saved ? JSON.parse(saved) : null;
  });
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const [isDataSaved, setIsDataSaved] = useState(false);

  const cartItems = useSelector((state) => state.cart.items) || [];
  const user = useSelector((state) => state.auth.user);
  const { flashProducts = [] } = useSelector((state) => state.products);
  const dispatch = useDispatch();

  // Fonction pour nettoyer les données du checkout
  const clearCheckoutData = () => {
    localStorage.removeItem('checkout_currentStep');
    localStorage.removeItem('checkout_completedSteps');
    localStorage.removeItem('checkout_paymentMethod');
    localStorage.removeItem('checkout_orderNote');
    localStorage.removeItem('checkout_deliveryCost');
    localStorage.removeItem('checkout_shippingAddress');
    localStorage.removeItem('checkout_couponCode');
    localStorage.removeItem('checkout_appliedCoupon');
    localStorage.removeItem('checkout_selectedSavedAddress');
    localStorage.removeItem('checkout_payerPhone');
    localStorage.removeItem('checkout_isPayerPhoneValid');
  };

  // Nettoyer les données du checkout quand l'utilisateur quitte la page
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Ne pas nettoyer automatiquement, laisser l'utilisateur reprendre où il s'est arrêté
    };

    const handlePopState = () => {
      // Si l'utilisateur revient en arrière depuis une autre page, nettoyer les données
      clearCheckoutData();
    };

    // Nettoyer les données quand le composant se démonte (navigation vers une autre page)
    const handleComponentUnmount = () => {
      clearCheckoutData();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      // Nettoyer les données lors du démontage du composant
      handleComponentUnmount();
    };
  }, []);

  // Sauvegarder automatiquement les données du formulaire
  useEffect(() => {
    localStorage.setItem('checkout_currentStep', currentStep.toString());
    // Ne pas afficher le toast pour le changement d'étape, seulement pour les données importantes
  }, [currentStep]);

  useEffect(() => {
    localStorage.setItem('checkout_completedSteps', JSON.stringify(completedSteps));
  }, [completedSteps]);

  useEffect(() => {
    localStorage.setItem('checkout_paymentMethod', paymentMethod);
  }, [paymentMethod]);

  useEffect(() => {
    localStorage.setItem('checkout_orderNote', orderNote);
  }, [orderNote]);

  useEffect(() => {
    localStorage.setItem('checkout_deliveryCost', deliveryCost.toString());
  }, [deliveryCost]);

  useEffect(() => {
    localStorage.setItem('checkout_shippingAddress', JSON.stringify(shippingAddress));
    // Afficher le toast seulement si l'adresse n'est pas vide
    if (shippingAddress.city || shippingAddress.district || shippingAddress.phone) {
      setIsDataSaved(true);
      setTimeout(() => setIsDataSaved(false), 2000);
    }
  }, [shippingAddress]);

  useEffect(() => {
    localStorage.setItem('checkout_couponCode', couponCode);
  }, [couponCode]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('checkout_appliedCoupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('checkout_appliedCoupon');
    }
  }, [appliedCoupon]);

  useEffect(() => {
    if (selectedSavedAddress) {
      localStorage.setItem('checkout_selectedSavedAddress', JSON.stringify(selectedSavedAddress));
    } else {
      localStorage.removeItem('checkout_selectedSavedAddress');
    }
  }, [selectedSavedAddress]);

  useEffect(() => {
    localStorage.setItem('checkout_payerPhone', payerPhone);
  }, [payerPhone]);

  useEffect(() => {
    localStorage.setItem('checkout_isPayerPhoneValid', isPayerPhoneValid.toString());
  }, [isPayerPhoneValid]);

  // ✅ Validation des produits du panier - vérifier qu'ils existent toujours en base
  const [invalidProducts, setInvalidProducts] = useState([]);
  const [isValidatingCart, setIsValidatingCart] = useState(false);
  const [hasValidatedCart, setHasValidatedCart] = useState(false);

  // Fonction pour valider les produits du panier
  const validateCartItems = async () => {
    if (!cartItems.length || !user?._id || hasValidatedCart) return;
    
    setIsValidatingCart(true);
    const invalidItems = [];
    
    try {
      // Vérifier chaque produit du panier
      for (const item of cartItems) {
        try {
          // Vérification basique de la structure
          if (!item || typeof item !== 'object') {
            invalidItems.push(item);
            continue;
          }
          
          // Vérifier que le produit existe et a un ID
          if (!item.product || !item.product._id) {
            invalidItems.push(item);
            continue;
          }
          
          // Vérifier que le produit a les propriétés essentielles
          if (!item.product.name || 
              typeof item.product.price !== 'number' || 
              typeof item.unitPrice !== 'number' ||
              item.product.price <= 0 ||
              item.unitPrice <= 0) {
            invalidItems.push(item);
            continue;
          }
        } catch (itemError) {
          invalidItems.push(item);
        }
      }
      
      setInvalidProducts(invalidItems);
      
      // Marquer que la validation a été effectuée
      setHasValidatedCart(true);
      
    } catch (error) {
      // En cas d'erreur, marquer quand même comme validé pour éviter les boucles
      setHasValidatedCart(true);
    } finally {
      setIsValidatingCart(false);
    }
  };

  // Valider le panier au chargement initial uniquement
  useEffect(() => {
    if (cartItems.length > 0 && user?._id && !hasValidatedCart) {
      validateCartItems();
    }
  }, [cartItems.length, user?._id, hasValidatedCart]);

  // Réinitialiser la validation quand l'utilisateur change
  useEffect(() => {
    setHasValidatedCart(false);
    setInvalidProducts([]);
  }, [user?._id]);

  // Filtrer les produits valides uniquement
  const validCartItems = cartItems.filter(item => 
    item && 
    item.product && 
    item.product._id && 
    item.product.name && 
    typeof item.product.price === 'number' && 
    item.product.price > 0 &&
    typeof item.unitPrice === 'number' && 
    item.unitPrice > 0
  );

    // Charger les produits flash
  useEffect(() => {
    dispatch(fetchFlashProductsThunk({ page: 1, limit: 10 }));
  }, [dispatch]);
  
  // Charger le panier si l'utilisateur est connecté
  useEffect(() => {
    if (user?._id) {
      dispatch(fetchCart(user._id));
    }
  }, [dispatch, user?._id]);
  
  // ✅ Charger automatiquement les adresses sauvegardées si l'utilisateur est connecté
  useEffect(() => {
    if (user?._id && !selectedSavedAddress) {
      // Vérifier s'il y a des adresses sauvegardées et sélectionner la première par défaut
      // Cette logique sera gérée par le composant AddressSelector
    }
  }, [user?._id, selectedSavedAddress]);
  
  // Auto-rotation du carrousel flash
  useEffect(() => {
    if (flashProducts.length > 0) {
      const interval = setInterval(() => {
        setCurrentFlashIndex((prev) => (prev + 1) % flashProducts.length);
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [flashProducts.length]);

  // Validation de l'adresse simplifiée
  const isAddressValid = () => {
    // ✅ Si une adresse sauvegardée est sélectionnée, elle est automatiquement valide
    if (selectedSavedAddress) {
      return true;
    }
    
    // Sinon, valider le formulaire de saisie
    return shippingAddress.city && 
           shippingAddress.phone && 
           shippingAddress.phone.length >= 9 &&
           (villesData[shippingAddress.city]?.length === 0 || shippingAddress.district);
  };

  // Validation de la méthode de paiement (pour passer à l'étape suivante)
  const isPaymentMethodValid = () => {
    // Une méthode de paiement doit être sélectionnée
    if (!paymentMethod) {
      return false;
    }

    // Pour les paiements mobile money, le numéro Orange/MTN Money est obligatoire
    if (paymentMethod === 'mobile' && !isPayerPhoneValid) {
      return false;
    }

    // Pour les autres méthodes de paiement, aucune validation supplémentaire requise
    return true;
  };

  // Validation complète pour le paiement (adresse + numéro de paiement si nécessaire)
  const isPaymentValid = () => {
    // L'adresse doit toujours être valide
    if (!isAddressValid()) {
      return false;
    }

    // Pour les paiements mobile money, le numéro Orange/MTN Money est obligatoire
    if (paymentMethod === 'mobile' && !isPayerPhoneValid) {
      return false;
    }

    // Pour les autres méthodes de paiement Neero, aucune validation supplémentaire requise
    // (card, bank_transfer, neero_pay, crypto)

    return true;
  };

  // Filtrer les villes basées sur la recherche
  const filteredCities = Object.keys(villesData).filter(city =>
    city.toLowerCase().includes(searchCity.toLowerCase())
  );

  // Filtrer les quartiers basés sur la recherche (en éliminant les doublons)
  const filteredDistricts = shippingAddress.city && villesData[shippingAddress.city] 
    ? [...new Set(villesData[shippingAddress.city])].filter(district =>
        district.toLowerCase().includes(searchDistrict.toLowerCase())
      )
    : [];

  // Calcul du total
  const items = validCartItems.map(item => {
    const base = {
      product: item.product?._id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: Number(item.unitPrice ?? 0) * (item.quantity ?? 1)
    };
    const variantValue = item.variantId || item.variant;
    if (variantValue && typeof variantValue === 'string' && variantValue.length === 24) {
      base.variant = variantValue;
    }
    return base;
  });
  const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);
  
  // Calcul de la réduction du coupon
  const calculateCouponDiscount = () => {
    if (!appliedCoupon) return 0;
    
    if (appliedCoupon.type === 'Pourcentage') {
      // Extraire le pourcentage (ex: "20%" -> 20)
      const percentage = parseFloat(appliedCoupon.discount.replace('%', ''));
      const discount = (totalAmount * percentage) / 100;
      
      // Appliquer la réduction maximale si définie
      if (appliedCoupon.maxDiscount && discount > parseFloat(appliedCoupon.maxDiscount)) {
        return parseFloat(appliedCoupon.maxDiscount);
      }
      return discount;
    } else {
      // Montant fixe
      return parseFloat(appliedCoupon.discount);
    }
  };

  const couponDiscount = calculateCouponDiscount();
  
  // Fonction de calcul des frais de livraison
  const calculateDeliveryCost = (city) => {
    const zone = deliveryZones[city];
    if (!zone) return 5000; // Frais par défaut pour les villes non répertoriées
    return zone.baseCost;
  };
  
  // Calcul du total avec frais de livraison et réduction du coupon
  const totalWithDelivery = totalAmount + deliveryCost - couponDiscount;

  // Fonction pour mettre à jour la quantité
  const handleQuantityUpdate = async (item, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await dispatch(updateCartItemQuantityAsync({
        userId: user._id,
        productId: item.product._id,
        variantId: item.variantId || null,
        quantity: newQuantity
      })).unwrap();
      
      // Recharger le panier après mise à jour pour s'assurer que les données sont complètes
      if (user._id) {
        dispatch(fetchCart(user._id));
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la quantité:', error);
    }
  };

  // Fonction pour supprimer un article
  const handleRemoveItem = async (item) => {
    try {
      await dispatch(removeFromCartAsync({
        userId: user._id,
        productId: item.product._id,
        variantId: item.variantId || null
      })).unwrap();
      
      // Recharger le panier après suppression pour s'assurer que les données sont complètes
      if (user._id) {
        dispatch(fetchCart(user._id));
      }
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  };

  // Navigation du carrousel flash
  const nextFlashProduct = () => {
    setCurrentFlashIndex((prev) => (prev + 1) % flashProducts.length);
  };

  const prevFlashProduct = () => {
    setCurrentFlashIndex((prev) => (prev - 1 + flashProducts.length) % flashProducts.length);
  };

  // Calculer le pourcentage de réduction
  const calculateDiscount = (originalPrice, discountedPrice) => {
    if (!originalPrice || !discountedPrice) return 0;
    return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
  };

  // ✅ Fonction pour créer la commande après paiement réussi
  const createOrderAfterPayment = async (paymentReference, isTemporary = false) => {
    try {
    // ✅ Nettoyer l'adresse avant de l'envoyer
    const cleanAddress = (address) => {
      if (!address) return address;
      
      // Garder seulement les champs nécessaires pour l'adresse de livraison
      const {
        city,
        district,
        country,
        phone,
        emergencyContact,
        // Ignorer les propriétés de base de données
        _id,
        userId,
        label,
        isDefault,
        isActive,
        createdAt,
        updatedAt,
        __v,
        ...rest
      } = address;

      return {
        city: city || '',
        district: district || '',
        country: country || 'Cameroun',
        phone: phone || '',
        emergencyContact: emergencyContact || ''
      };
    };
    
    // ✅ Utiliser l'adresse sélectionnée ou l'adresse saisie, mais la nettoyer
    const addressToUse = selectedSavedAddress || shippingAddress;
    const cleanShippingAddress = cleanAddress(addressToUse);
    
      // ✅ Préparer les items avec la structure attendue par le backend
      const itemsForOrder = validCartItems.map(item => ({
        product: item.product?._id,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: (item.unitPrice ?? 0) * (item.quantity ?? 1),
        productName: item.product?.name || 'Produit',
        // Ajouter la variante si elle existe
        ...(item.variantId && { variant: item.variantId })
    }));
    
    const orderData = {
      client: user._id,
        items: itemsForOrder,
      shippingCost: deliveryCost,
      taxAmount: 0,
        status: isTemporary ? 'En attente' : 'Payée', // Statut selon le contexte
      note: orderNote || '',
      shippingAddress: cleanShippingAddress,
      expectedDeliveryDate: new Date().toISOString(),
        // Ajouter la référence de paiement seulement si ce n'est pas temporaire
        ...(paymentReference && !isTemporary && { paymentReference }),
      // Ajouter le code coupon si appliqué
      ...(appliedCoupon && { couponCode: appliedCoupon.code })
    };
    
      console.log(`📦 Création de commande ${isTemporary ? 'temporaire' : 'après paiement réussi'}:`, orderData);
      const response = await createOrder(orderData);
      console.log('✅ Commande créée avec succès:', response);
      
      // Incrémenter le compteur d'utilisation du coupon seulement après paiement réussi
      if (appliedCoupon && !isTemporary) {
          try {
            await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/coupons/${appliedCoupon.code}/use`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
                'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key'
              }
            });
          } catch (error) {
            console.error('Erreur lors de l\'incrémentation du compteur de coupon:', error);
        }
      }
      
      return response;
    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      throw error;
    }
  };

  const handlePay = async () => {
    // ✅ Vérifications de sécurité avant le paiement
    if (!isAddressValid() || validCartItems.length === 0 || !user?._id) return;
    
    // ✅ Vérifier qu'il n'y a pas de produits invalides
    if (invalidProducts.length > 0) {
      setError('Veuillez d\'abord nettoyer votre panier des produits supprimés.');
      return;
    }
    
    // ✅ Vérifier que tous les produits sont valides
    if (validCartItems.length !== cartItems.length) {
      setError('Certains produits de votre panier ne sont plus disponibles. Veuillez rafraîchir la page.');
      return;
    }
    
    setIsPaying(true);
    setPaymentStatus('processing');
    setError(null);
    
    try {
      // Pour le paiement à la livraison, créer la commande directement
      if (paymentMethod === 'cash') {
        const response = await createOrderAfterPayment('CASH_PAYMENT');
        dispatch(clearCartAsync(user._id));
        clearCheckoutData(); // Nettoyer les données du checkout
        toast.success('Commande créée avec succès !');
        navigate('/commandes');
        return;
      }
      
      // Pour les autres méthodes de paiement, créer d'abord une commande temporaire
      console.log('📦 Création d\'une commande temporaire pour le paiement...');
      const tempOrderResponse = await createOrderAfterPayment('TEMP_ORDER', true);
      const tempOrderId = tempOrderResponse?._id || tempOrderResponse?.order?._id;
      
      if (!tempOrderId) {
        throw new Error('Impossible de créer la commande temporaire');
      }
      
      console.log('✅ Commande temporaire créée:', tempOrderId);
      
      // Maintenant créer le paiement avec l'ID de la commande
            const paymentData = {
        orderId: tempOrderId, // ✅ ID de commande requis par le backend
        amount: totalWithDelivery,
              currency: 'XAF',
              method: (() => {
                switch (paymentMethod) {
                  case 'mobile': return 'mobile_money';
                  case 'card': return 'card';
                  case 'bank_transfer': return 'bank_transfer';
                  case 'neero_pay': return 'neero_pay';
                  case 'crypto': return 'crypto';
                  default: return 'card';
                }
              })(),
        description: `Paiement LeCastor - ${validCartItems.length} article(s)`,
              customerEmail: user.email || 'client@example.com',
        customerPhone: paymentMethod === 'mobile' ? payerPhone : (shippingAddress.phone || user.phone || '+237000000000'),
        customerName: user.name || user.firstName || user.lastName || 'LeCastor',
        metadata: {
                method: paymentMethod === 'mobile' ? 'mobile_money' : 'card',
                ...(paymentMethod === 'mobile' && { mobileMoneyPhone: payerPhone })
              }
            };

            // Arrondir le montant pour XAF (pas de décimales)
            if (paymentData.currency === 'XAF') {
              paymentData.amount = Math.round(paymentData.amount);
            }

      console.log('💳 Données de paiement Neero avec orderId:', paymentData);
            setCurrentPaymentData(paymentData);
            setShowPaymentModal(true);
            setPaymentStatus('idle');
            
            } catch (err) {
      console.error('Erreur lors de la préparation du paiement:', err);
      setError('Erreur lors de la préparation du paiement');
          setPaymentStatus('failed');
        } finally {
          setIsPaying(false);
        }
  };

  // Fonctions pour gérer les coupons
  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError('Veuillez entrer un code de coupon');
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError('');
    setCouponSuccess('');

    try {
      // Utiliser le service de coupon existant
      const response = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/coupons/code/${couponCode.trim()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key'
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Code de coupon invalide');
        } else {
          throw new Error('Erreur lors de la vérification du coupon');
        }
      }

      const coupon = await response.json();
      
      // Vérifier si le coupon est valide
      if (coupon.status !== 'Actif') {
        setCouponError('Ce coupon n\'est plus actif');
        return;
      }

      // Vérifier la date d'expiration
      const now = new Date();
      const endDate = new Date(coupon.endDate);
      if (now > endDate) {
        setCouponError('Ce coupon a expiré');
        return;
      }

      // Vérifier la limite d'utilisation
      if (coupon.usageLimit !== 'Illimité' && coupon.usedCount >= coupon.usageLimit) {
        setCouponError('Ce coupon a atteint sa limite d\'utilisation');
        return;
      }

      // Vérifier le montant minimum d'achat
                if (totalAmount < parseFloat(coupon.minPurchase)) {
            setCouponError(`Montant minimum requis : ${formatCouponAmount(coupon.minPurchase)} XAF`);
            return;
          }

      // Appliquer le coupon
      setAppliedCoupon(coupon);
      setCouponSuccess(`Coupon appliqué ! Réduction de ${coupon.discount}`);
      setCouponCode('');
      
    } catch (error) {
      console.error('Erreur lors de l\'application du coupon:', error);
      setCouponError(error.message || 'Code de coupon invalide ou expiré');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess('');
    setCouponError('');
  };

  // Sélectionner une ville
  const selectCity = (city) => {
    setShippingAddress({ ...shippingAddress, city, district: '' });
    setShowCityPopover(false);
    setSearchCity('');
    setAddressTouched(true);
    
    // Calculer les frais de livraison pour la ville sélectionnée
    const newDeliveryCost = calculateDeliveryCost(city);
    setDeliveryCost(newDeliveryCost);
  };

  // Sélectionner un quartier
  const selectDistrict = (district) => {
    setShippingAddress({ ...shippingAddress, district });
    setShowDistrictPopover(false);
    setSearchDistrict('');
    setAddressTouched(true);
  };

  // Gérer le changement du numéro de téléphone du payeur
  const handlePayerPhoneChange = (value, country) => {
    setPayerPhone(value);
  };

  // Valider le numéro de téléphone du payeur
  const handlePayerPhoneValidation = (isValid, value) => {
    setIsPayerPhoneValid(isValid);
    if (isValid) {
      setPayerPhone(value);
    }
  };

  // Fonctions de gestion des étapes
  const steps = [
    { id: 1, title: 'Panier', description: 'Vérifiez vos articles' },
    { id: 2, title: 'Adresse', description: 'Adresse de livraison' },
    { id: 3, title: 'Paiement', description: 'Méthode de paiement' },
    { id: 4, title: 'Confirmation', description: 'Récapitulatif' }
  ];

  const goToStep = (stepNumber) => {
    if (stepNumber <= currentStep || completedSteps.includes(stepNumber)) {
      setCurrentStep(stepNumber);
    }
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      // Marquer l'étape actuelle comme terminée
      if (!completedSteps.includes(currentStep)) {
        setCompletedSteps([...completedSteps, currentStep]);
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepCompleted = (stepNumber) => {
    return completedSteps.includes(stepNumber);
  };

  const isStepAccessible = (stepNumber) => {
    return stepNumber <= currentStep || completedSteps.includes(stepNumber);
  };

  // Fonction pour gérer le changement de numéro de téléphone
  const handlePhoneChange = (value, isValid) => {
    setPayerPhone(value);
    setIsPayerPhoneValid(isValid);
  };

  // ✅ Nouvelle fonction pour gérer la sélection d'une adresse sauvegardée
  const handleAddressSelect = (address) => {
    if (address) {
      // Pré-remplir les champs avec l'adresse sélectionnée
      setShippingAddress({
        city: address.city,
        district: address.district || '',
        country: address.country || 'Cameroun',
        phone: address.phone,
        emergencyContact: address.emergencyContact || ''
      });
      
      // Calculer les frais de livraison pour la ville sélectionnée
      const newDeliveryCost = calculateDeliveryCost(address.city);
      setDeliveryCost(newDeliveryCost);
      
      setSelectedSavedAddress(address);
      setShowAddressSelector(false);
      setAddressTouched(true);
    } else {
      // Réinitialiser si aucune adresse n'est sélectionnée
      setSelectedSavedAddress(null);
    }
  };

  // ✅ Fonction pour basculer vers le formulaire de nouvelle adresse
  const handleNewAddress = () => {
    setShowAddressSelector(false);
    setSelectedSavedAddress(null);
    // Réinitialiser les champs pour permettre la saisie d'une nouvelle adresse
    setShippingAddress({
      city: '',
      district: '',
      country: 'Cameroun',
      phone: '',
      emergencyContact: ''
    });
    setDeliveryCost(0);
    setAddressTouched(false);
  };

  // Fermer les popovers quand on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.city-popover') && !event.target.closest('.district-popover')) {
        setShowCityPopover(false);
        setShowDistrictPopover(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fonctions de gestion du modal de paiement
  const handlePaymentSuccess = async (response) => {
    console.log('Paiement réussi:', response);
    setPaymentStatus('success');
    
    try {
      // Mettre à jour la commande existante avec le statut "Payée"
      const paymentReference = response.reference || response.paymentId || 'PAYMENT_SUCCESS';
      
      // Récupérer l'ID de la commande temporaire depuis les métadonnées du paiement
      const orderId = currentPaymentData?.orderId;
      
      if (orderId) {
        // Mettre à jour le statut de la commande existante
        await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/orders/${orderId}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status: 'Payée',
            paymentReference: paymentReference,
            paidAt: new Date().toISOString()
          })
        });
        
        console.log('✅ Commande mise à jour avec le statut "Payée"');
      }
      
      // Incrémenter le compteur d'utilisation du coupon si appliqué
      if (appliedCoupon) {
        try {
          await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/coupons/${appliedCoupon.code}/use`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
              'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key'
            }
          });
        } catch (error) {
          console.error('Erreur lors de l\'incrémentation du compteur de coupon:', error);
        }
      }
      
    toast.success('Paiement effectué avec succès !');
    
    // Vider le panier et rediriger vers les commandes
    dispatch(clearCartAsync(user._id));
    clearCheckoutData(); // Nettoyer les données du checkout
    setTimeout(() => {
      navigate('/commandes');
    }, 2000);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la commande après paiement:', error);
      toast.error('Paiement réussi mais erreur lors de la mise à jour de la commande. Contactez le support.');
      setPaymentStatus('failed');
    }
  };

  const handlePaymentError = (error) => {
    console.error('Erreur de paiement:', error);
    setPaymentStatus('failed');
    toast.error('Erreur lors du paiement. Veuillez réessayer.');
    
    // Pas de redirection automatique en cas d'erreur de paiement
    // L'utilisateur peut réessayer
  };

  const handlePaymentModalClose = () => {
    setShowPaymentModal(false);
    setCurrentPaymentData(null);
    setPaymentStatus('idle');
  };

  // ✅ Fonction pour nettoyer manuellement les produits invalides
  const handleCleanInvalidProducts = async () => {
    if (!user?._id || invalidProducts.length === 0) return;
    
    try {
      setIsValidatingCart(true);
      let successCount = 0;
      let errorCount = 0;
      
      // Supprimer tous les produits invalides
      for (const invalidItem of invalidProducts) {
        try {
          // Vérifier que l'item a les propriétés nécessaires avant suppression
          if (invalidItem && invalidItem.product && invalidItem.product._id) {
            await dispatch(removeFromCartAsync({
              userId: user._id,
              productId: invalidItem.product._id,
              variantId: invalidItem.variantId || null
            })).unwrap();
            successCount++;
          } else {
            errorCount++;
          }
        } catch (error) {
          errorCount++;
        }
      }
      
      // Vider la liste des produits invalides
      setInvalidProducts([]);
      
      // Afficher le résultat du nettoyage
      if (successCount > 0) {
        toast.success(`${successCount} produit(s) supprimé(s) avec succès !`);
      }
      
      if (errorCount > 0) {
        toast.warning(`${errorCount} produit(s) n'ont pas pu être supprimés.`);
      }
      
      // Recharger le panier seulement si des suppressions ont réussi
      if (successCount > 0) {
        dispatch(fetchCart(user._id));
      }
      
    } catch (error) {
      toast.error('Erreur lors du nettoyage du panier');
    } finally {
      setIsValidatingCart(false);
    }
  };



  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-8 relative overflow-hidden">
      {/* Indicateur de sauvegarde */}
      {isDataSaved && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center space-x-2">
          <CheckCircle className="w-4 h-4" />
          <span>Données sauvegardées</span>
        </div>
      )}
      
      {/* Navigation des étapes */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Finaliser votre commande</h1>
            <div className="text-sm text-gray-500">
              Étape {currentStep} sur {steps.length}
            </div>
          </div>
          
          {/* Barre de progression */}
          <div className="mt-6">
            <div className="flex items-start">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center flex-1">
                  {/* Cercle de l'étape */}
                  <div className="flex flex-col items-center flex-1">
                    <button
                      onClick={() => goToStep(step.id)}
                      disabled={!isStepAccessible(step.id)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 mb-3 ${
                        currentStep === step.id
                          ? 'bg-primary text-white shadow-lg'
                          : isStepCompleted(step.id)
                          ? 'bg-green-500 text-white'
                          : isStepAccessible(step.id)
                          ? 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {isStepCompleted(step.id) ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : (
                        step.id
                      )}
                    </button>
                    
                    {/* Titre et description de l'étape */}
                    <div className="text-center">
                      <div className={`text-sm font-medium ${
                        currentStep === step.id ? 'text-primary' : 
                        isStepCompleted(step.id) ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        {step.title}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {step.description}
                      </div>
                    </div>
                  </div>
                  
                  {/* Ligne de connexion entre les étapes */}
                  {index < steps.length - 1 && (
                    <div className="flex justify-center flex-1">
                      <div className={`h-0.5 w-16 ${
                        isStepCompleted(step.id) ? 'bg-green-500' : 'bg-gray-200'
                      }`} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Formes géométriques en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Grandes formes de shopping cart bien visibles */}
        <div className="absolute -top-32 -left-32 w-64 h-64 bg-gradient-to-br from-primary/15 to-secondary/15 rounded-full blur-2xl"></div>
        <div className="absolute top-1/4 -right-24 w-48 h-48 bg-gradient-to-br from-accent/15 to-primary/15 rounded-full blur-2xl"></div>
        <div className="absolute bottom-1/4 -left-20 w-40 h-40 bg-gradient-to-br from-secondary/15 to-accent/15 rounded-full blur-2xl"></div>
        
        {/* Formes de panier d'achat bien visibles */}
        <div className="absolute top-1/3 left-1/4 w-24 h-24 border-2 border-primary/25 rounded-full flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-primary/35 rounded-full"></div>
        </div>
        <div className="absolute top-2/3 right-1/4 w-20 h-20 border-2 border-secondary/25 rounded-full flex items-center justify-center">
          <div className="w-10 h-10 border-2 border-secondary/35 rounded-full"></div>
        </div>
        
        {/* Formes de package/colis bien visibles */}
        <div className="absolute top-1/2 left-1/6 w-32 h-32 border-2 border-accent/25 transform rotate-45"></div>
        <div className="absolute bottom-1/3 right-1/6 w-28 h-28 border-2 border-primary/25 transform rotate-12"></div>
        
        {/* Icônes de shopping stylisées */}
        <div className="absolute top-1/6 left-1/3 w-16 h-16 border-2 border-primary/30 rounded-lg flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary/40 rounded-md"></div>
        </div>
        
        {/* Formes de carte de crédit */}
        <div className="absolute top-3/4 right-1/3 w-20 h-12 border-2 border-secondary/30 rounded-lg transform rotate-6"></div>
        <div className="absolute bottom-1/6 left-1/4 w-16 h-10 border-2 border-accent/30 rounded-lg transform -rotate-6"></div>
        
        {/* Lignes décoratives plus visibles */}
        <div className="absolute top-1/4 left-1/2 w-0.5 h-40 bg-gradient-to-b from-transparent via-primary/20 to-transparent"></div>
        <div className="absolute bottom-1/4 right-1/3 w-0.5 h-32 bg-gradient-to-b from-transparent via-secondary/20 to-transparent"></div>
        <div className="absolute top-1/2 left-1/6 w-0.5 h-24 bg-gradient-to-b from-transparent via-accent/20 to-transparent"></div>
        
        {/* Points décoratifs plus gros */}
        <div className="absolute top-1/6 left-1/3 w-3 h-3 bg-primary/30 rounded-full"></div>
        <div className="absolute top-2/3 right-1/6 w-2.5 h-2.5 bg-secondary/30 rounded-full"></div>
        <div className="absolute bottom-1/6 left-2/3 w-2 h-2 bg-accent/30 rounded-full"></div>
        <div className="absolute top-1/3 right-1/2 w-2.5 h-2.5 bg-primary/25 rounded-full"></div>
        
        {/* Formes de tag/étiquette de prix */}
        <div className="absolute top-1/4 right-1/6 w-16 h-8 border-2 border-accent/25 rounded-full transform rotate-12"></div>
        <div className="absolute bottom-1/4 left-1/2 w-12 h-6 border-2 border-primary/25 rounded-full transform -rotate-12"></div>
        
        {/* Formes de flèches de navigation */}
        <div className="absolute top-1/3 right-1/3 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-b-12 border-b-primary/20 transform rotate-45"></div>
        <div className="absolute bottom-1/3 left-1/3 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-12 border-t-secondary/20 transform -rotate-45"></div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 relative z-10">
        {/* Contenu conditionnel selon l'étape */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Section Vente Flash - Colonne de gauche avec design amélioré - TOUJOURS VISIBLE */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border-2 border-amber-200/30 p-6 mb-6 shadow-lg">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white text-2xl font-bold">🎯</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Offre Spéciale</h3>
                <p className="text-sm text-gray-600 mb-4">Profitez de nos réductions exclusives</p>
                
                {/* Image publicitaire */}
                <div className="relative mb-4">
                  <img 
                    src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80" 
                    alt="Offre spéciale" 
                    className="w-full h-32 object-cover rounded-xl shadow-md"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "https://dummyimage.com/400x200/D2691E/8B4513?text=Offre+Spéciale";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent rounded-xl"></div>
                </div>
                
                {/* Badge de promotion */}
                <div className="inline-block bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-full text-sm font-bold mb-3 shadow-lg">
                  -25% sur toute la collection
                </div>
                
                {/* Call-to-action */}
                <button className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 px-4 rounded-xl hover:from-primary/90 hover:to-secondary/90 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02]">
                  Découvrir les offres
                </button>
                
                {/* Informations supplémentaires */}
                <div className="mt-4 p-3 bg-white/70 rounded-lg border border-amber-200/50">
                  <p className="text-xs text-amber-700 font-medium">
                    ⏰ Offre limitée • 🚚 Livraison gratuite • 💳 Paiement sécurisé
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-amber-200/30 p-6 sticky top-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center">
                  <Clock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Ventes Flash</h2>
                  <p className="text-sm text-gray-600">Offres spéciales à durée limitée</p>
                </div>
                <Tag className="w-5 h-5 text-red-500" />
              </div>
              
              {flashProducts && flashProducts.length > 0 ? (
                <div className="relative">
                  {/* Produit flash actuel avec design amélioré */}
                  <div className="bg-gradient-to-br from-red-50 via-orange-50 to-amber-50 rounded-xl p-4 border-2 border-red-200/50 shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className="relative mb-4">
                      <img
                        src={
                          flashProducts[currentFlashIndex]?.images &&
                          flashProducts[currentFlashIndex].images.length > 0 &&
                          flashProducts[currentFlashIndex].images[0] !== ""
                            ? flashProducts[currentFlashIndex].images[0]
                            : "https://dummyimage.com/300x200/d9d9d9/555555"
                        }
                        alt={flashProducts[currentFlashIndex]?.name || 'Produit Flash'}
                        className="w-full h-48 object-cover rounded-xl shadow-md hover:shadow-lg transition-all duration-300"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "https://dummyimage.com/300x200/d9d9d9/555555";
                        }}
                      />
                      {/* Badge de réduction amélioré */}
                      {flashProducts[currentFlashIndex]?.price && flashProducts[currentFlashIndex]?.flashPrice && (
                        <div className="absolute top-3 right-3 bg-gradient-to-r from-red-500 to-orange-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-lg">
                          -{calculateDiscount(flashProducts[currentFlashIndex].price, flashProducts[currentFlashIndex].flashPrice)}%
                        </div>
                      )}
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-3 text-center text-lg">
                      {flashProducts[currentFlashIndex]?.name || 'Produit Flash'}
                    </h3>
                    
                    <div className="flex items-center justify-center gap-3 mb-4">
                      {flashProducts[currentFlashIndex]?.flashPrice ? (
                        <>
                          <span className="text-xl font-bold text-red-600">
                            {formatPriceDisplay(flashProducts[currentFlashIndex].flashPrice)} XAF
                          </span>
                          <span className="text-sm text-gray-500 line-through">
                            {formatPriceDisplay(flashProducts[currentFlashIndex].price)} XAF
                          </span>
                        </>
                      ) : (
                        <span className="text-xl font-bold text-gray-900">
                          {formatPriceDisplay(flashProducts[currentFlashIndex]?.price || 0)} XAF
                        </span>
                      )}
                    </div>
                    
                    <button
                      onClick={() => navigate(`/products/${flashProducts[currentFlashIndex]?._id}`)}
                      className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 px-4 rounded-xl hover:from-primary/90 hover:to-secondary/90 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                    >
                      Voir le produit
                    </button>
                  </div>
                  
                  {/* Navigation du carrousel améliorée */}
                  <div className="flex items-center justify-between mt-6">
                    <button
                      onClick={prevFlashProduct}
                      className="p-2.5 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50"
                      disabled={flashProducts.length <= 1}
                    >
                      <ArrowLeft className="w-4 h-4 text-gray-600" />
                    </button>
                    
                    {/* Indicateurs de position améliorés */}
                    <div className="flex gap-2">
                      {flashProducts.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentFlashIndex(index)}
                          className={`w-3 h-3 rounded-full transition-all duration-300 ${
                            index === currentFlashIndex 
                              ? 'bg-gradient-to-r from-primary to-secondary shadow-lg' 
                              : 'bg-gray-300 hover:bg-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                    
                    <button
                      onClick={nextFlashProduct}
                      className="p-2.5 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50"
                      disabled={flashProducts.length <= 1}
                    >
                      <ArrowRight className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  
                  {/* Liste des autres produits flash améliorée */}
                  <div className="mt-6 space-y-3">
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Autres offres flash :</p>
                    {flashProducts.slice(0, 3).map((product, index) => (
                      <div
                        key={product._id}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-300 border-2 ${
                          index === currentFlashIndex 
                            ? 'bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30 shadow-lg' 
                            : 'bg-gray-50 hover:bg-gray-100 border-gray-200 hover:border-gray-300 hover:shadow-md'
                        }`}
                        onClick={() => setCurrentFlashIndex(index)}
                      >
                        <img
                          src={
                            product.images && product.images.length > 0 && product.images[0] !== ""
                              ? product.images[0]
                              : "https://dummyimage.com/50x50/d9d9d9/555555"
                          }
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded-lg shadow-sm"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "https://dummyimage.com/50x50/d9d9d9/555555";
                          }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                          <p className="text-sm text-red-600 font-bold">
                            {product.flashPrice ? formatPriceDisplay(product.flashPrice) : formatPriceDisplay(product.price)} XAF
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Aucune vente flash disponible</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Section Checkout - Colonne de droite avec design amélioré */}
          <div className="lg:col-span-2">
            {/* Étape 1: Panier */}
            {currentStep === 1 && (
              <>
                {/* Header pour l'étape 1 */}
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
                    Vérifiez votre panier
                  </h1>
                  <p className="text-gray-600 text-lg">Récapitulatif de vos articles</p>
                </div>
                
                {/* Récapitulatif des produits avec design amélioré */}
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl border border-amber-200/30 p-6 mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-lg">1</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900">Récapitulatif de votre commande</h2>
                
                {/* ✅ Indicateur de validation du panier */}
                {isValidatingCart && (
                  <div className="flex items-center gap-2 text-sm text-blue-600">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span>Validation du panier...</span>
                  </div>
                )}
              </div>

              {/* ✅ Alerte si des produits invalides ont été détectés */}
              {invalidProducts.length > 0 && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-800">
                    <span className="text-lg">⚠️</span>
                    <div className="flex-1">
                      <p className="font-medium">Produits supprimés détectés</p>
                      <p className="text-sm text-red-600">
                        {invalidProducts.length} produit(s) ont été supprimés de votre panier car ils ne sont plus disponibles.
                      </p>
                    </div>
                    <button
                      onClick={handleCleanInvalidProducts}
                      disabled={isValidatingCart}
                      className="px-3 py-1.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      {isValidatingCart ? 'Nettoyage...' : 'Nettoyer le panier'}
                    </button>
                  </div>
                </div>
              )}
              
              <div className="space-y-4 mb-6">
                {validCartItems.length > 0 ? validCartItems.map((item, idx) => {
                  // Vérifier si les données du produit sont complètement chargées
                  const isProductLoaded = item.product && item.product.name;
                  
                  return (
                  <div key={`${item.product?._id || idx}-${item.variantId || ''}`} className="flex items-center bg-gradient-to-r from-amber-50/50 to-orange-50/50 rounded-xl p-4 gap-4 border border-amber-200/50 hover:border-amber-300/70 hover:shadow-lg transition-all duration-300">
                    {/* Image du produit */}
                    <div className="relative flex-shrink-0 w-20 h-20 overflow-hidden rounded-xl border-2 border-amber-200/50 bg-white cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all duration-300">
                      <img
                        src={
                          item.product &&
                          item.product.images &&
                          item.product.images.length > 0 &&
                          item.product.images[0] !== ""
                            ? item.product.images[0]
                            : "https://dummyimage.com/150x150/d9d9d9/555555"
                        }
                        alt={item.product?.name || 'Produit'}
                        className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105 cursor-pointer"
                        onClick={() => navigate(`/products/${item.product._id}`)}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "https://dummyimage.com/150x150/d9d9d9/555555";
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-300 rounded-xl pointer-events-none"></div>
                    </div>
                    
                    {/* Informations du produit */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 
                          className="text-base font-semibold text-gray-900 truncate cursor-pointer hover:text-primary hover:underline transition-all duration-200"
                          onClick={() => navigate(`/products/${item.product._id}`)}
                          title="Cliquez pour voir les détails du produit"
                        >
                          {isProductLoaded ? item.product.name : 'Chargement...'}
                        </h3>
                        <button
                          onClick={() => handleRemoveItem(item)}
                          className="text-red-500 hover:bg-red-50 rounded-full p-1.5 transition-all duration-300 hover:shadow-md"
                          title="Retirer du panier"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      {/* Contrôles de quantité améliorés */}
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuantityUpdate(item, item.quantity - 1)}
                            className="p-1.5 rounded-lg border-2 border-amber-200 bg-white hover:border-primary hover:bg-primary hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                            disabled={item.quantity <= 1}
                            aria-label="Diminuer la quantité"
                          >
                            <CircleMinus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center font-bold text-gray-900 text-sm select-none bg-white px-2 py-1 rounded-lg border border-amber-200">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityUpdate(item, item.quantity + 1)}
                            className="p-1.5 rounded-lg border-2 border-amber-200 bg-white hover:border-primary hover:bg-primary hover:text-white transition-all duration-300 shadow-sm hover:shadow-md"
                            aria-label="Augmenter la quantité"
                          >
                            <CirclePlus className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Prix unitaire et total améliorés */}
                        <div className="text-right">
                          <p className="text-xs text-gray-500 font-medium">Unitaire</p>
                          <p className="text-sm font-bold text-primary">{formatPriceDisplay(item.unitPrice ?? 0)} XAF</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500 font-medium">Total</div>
                          <div className="text-base font-bold text-secondary">{formatPriceDisplay((item.unitPrice ?? 0) * (item.quantity ?? 1))} XAF</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  );
                }) : (
                  <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                    <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500 text-lg">Aucun article dans votre panier</p>
                  </div>
                )}
              </div>
              
              {/* Total de la commande amélioré */}
              <div className="flex justify-between items-center border-t-2 border-amber-200/50 pt-6">
                <span className="font-bold text-lg text-gray-800">Total de la commande</span>
                <div className="text-right">
                  <span className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {formatPriceDisplay(totalAmount ?? 0)} XAF
                  </span>
                  <p className="text-sm text-gray-500">Sous-total des articles</p>
                </div>
              </div>
            </div>
            
            {/* Boutons de navigation pour l'étape 1 */}
            <div className="flex justify-end mt-8">
              <button
                onClick={nextStep}
                disabled={validCartItems.length === 0}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  validCartItems.length > 0
                    ? 'bg-primary text-white hover:bg-primary/90'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span>Continuer vers l'adresse</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            {/* Message d'erreur pour l'étape 1 */}
            {validCartItems.length === 0 && (
              <div className="mt-4 text-center text-red-500 font-semibold">
                Votre panier est vide. Ajoutez des articles pour continuer.
              </div>
            )}
              </>
            )}
            
            {/* Étape 2: Adresse de livraison */}
            {currentStep === 2 && (
              <>
                {/* Header pour l'étape 2 */}
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
                    Adresse de livraison
                  </h1>
                  <p className="text-gray-600 text-lg">Où souhaitez-vous recevoir votre commande ?</p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-md mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">2</span>
                      </div>
                      <h2 className="text-lg font-semibold">Adresse de livraison</h2>
                    </div>
                
                {/* ✅ Bouton pour basculer entre adresses sauvegardées et nouvelle adresse */}
                {user?._id && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddressSelector(!showAddressSelector)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-all duration-200 ${
                        showAddressSelector
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {showAddressSelector ? 'Nouvelle adresse' : 'Adresses sauvegardées'}
                    </button>
                  </div>
                )}
              </div>

              {/* ✅ Sélecteur d'adresses sauvegardées */}
              {showAddressSelector && user?._id && (
                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <AddressSelector
                    userId={user._id}
                    onAddressSelect={handleAddressSelect}
                    selectedAddress={selectedSavedAddress}
                    onNewAddress={handleNewAddress}
                    showSavedAddresses={true}
                  />
                </div>
              )}

              {/* ✅ Indicateur d'adresse sélectionnée */}
              {selectedSavedAddress && !showAddressSelector && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">✅</span>
                      <span className="text-sm text-green-800">
                        <strong>Adresse sélectionnée :</strong> {selectedSavedAddress.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddressSelector(true)}
                      className="text-xs text-green-600 hover:text-green-800 underline"
                    >
                      Changer
                    </button>
                  </div>
                </div>
              )}

              {/* Formulaire d'adresse - affiché seulement si pas de sélecteur ou si nouvelle adresse */}
              {(!showAddressSelector || !selectedSavedAddress) && (
                <form className="grid grid-cols-1 sm:grid-cols-2 gap-4" onSubmit={e => e.preventDefault()}>
                {/* Champ Ville */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Ville *</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder="Sélectionner une ville"
                      value={shippingAddress.city}
                      onChange={(e) => {
                        setShippingAddress({ ...shippingAddress, city: e.target.value });
                        setSearchCity(e.target.value);
                        setShowCityPopover(true);
                        setAddressTouched(true);
                      }}
                      onFocus={() => setShowCityPopover(true)}
                      className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                      required
                    />
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  </div>
                  
                  {/* Popover Ville */}
                  {showCityPopover && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto city-popover">
                      <div className="p-2">
                        <input
                          type="text"
                          placeholder="Rechercher une ville..."
                          value={searchCity}
                          onChange={(e) => setSearchCity(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                          autoFocus
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {filteredCities.length > 0 ? (
                          filteredCities.map((city, index) => (
                            <button
                              key={`city-${city}-${index}`}
                              type="button"
                              onClick={() => selectCity(city)}
                              className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                            >
                              {city}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-2 text-gray-500">Aucune ville trouvée</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Champ Quartier */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quartier {villesData[shippingAddress.city]?.length > 0 ? '*' : '(optionnel)'}
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      placeholder={
                        !shippingAddress.city 
                          ? "Sélectionnez d'abord une ville"
                          : villesData[shippingAddress.city]?.length > 0
                            ? "Sélectionner un quartier"
                            : "Entrez un quartier (optionnel)"
                      }
                      value={shippingAddress.district}
                      onChange={(e) => {
                        setShippingAddress({ ...shippingAddress, district: e.target.value });
                        if (villesData[shippingAddress.city]?.length > 0) {
                          setSearchDistrict(e.target.value);
                          setShowDistrictPopover(true);
                        }
                        setAddressTouched(true);
                      }}
                      onFocus={() => {
                        if (shippingAddress.city && villesData[shippingAddress.city]?.length > 0) {
                          setShowDistrictPopover(true);
                        }
                      }}
                      disabled={!shippingAddress.city}
                      className={`w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
                        !shippingAddress.city ? 'bg-gray-100 cursor-not-allowed' : ''
                      }`}
                      required={villesData[shippingAddress.city]?.length > 0}
                    />
                    {villesData[shippingAddress.city]?.length > 0 && (
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    )}
                  </div>
                  
                  {/* Popover Quartier - seulement pour les villes qui en ont */}
                  {showDistrictPopover && shippingAddress.city && villesData[shippingAddress.city]?.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto district-popover">
                      <div className="p-2">
                        <input
                          type="text"
                          placeholder="Rechercher un quartier..."
                          value={searchDistrict}
                          onChange={(e) => setSearchDistrict(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                          autoFocus
                        />
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {filteredDistricts.length > 0 ? (
                          filteredDistricts.map((district, index) => (
                            <button
                              key={`${shippingAddress.city}-${district}-${index}`}
                              type="button"
                              onClick={() => selectDistrict(district)}
                              className="w-full text-left px-4 py-2 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                            >
                              {district}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-2 text-gray-500">Aucun quartier trouvé</div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Message d'aide pour les villes sans quartiers répertoriés */}
                  {shippingAddress.city && villesData[shippingAddress.city]?.length === 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      Cette ville n'a pas de quartiers répertoriés. Vous pouvez entrer un quartier de votre choix.
                    </p>
                  )}
                </div>

                {/* Champ Numéro WhatsApp */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Votre numéro de téléphone (WhatsApp) *
                  </label>
                  <CheckoutPhoneInput
                    value={shippingAddress.phone || ''}
                    onChange={(value) => setShippingAddress({ ...shippingAddress, phone: value })}
                    name="shippingPhone"
                    placeholder="📱 Votre numéro WhatsApp pour la livraison"
                  />
                </div>

                {/* Champ Contact d'un proche */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact d'un proche (optionnel)
                  </label>
                  <CheckoutPhoneInput
                    value={shippingAddress.emergencyContact || ''}
                    onChange={(value) => setShippingAddress({ ...shippingAddress, emergencyContact: value })}
                    name="emergencyContact"
                    placeholder="📞 Numéro d'un proche en cas d'urgence"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Ce numéro sera utilisé uniquement en cas de problème avec la livraison
                  </p>
                </div>
              </form>
              )}
               
               {/* Affichage de l'adresse et frais de livraison combinés */}
              {(shippingAddress.city || selectedSavedAddress) && (
                <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg">
                  {/* Adresse de livraison */}
                  <div className="mb-4 pb-3 border-b border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-green-600">📍</span>
                      <span className="font-medium text-green-800">Adresse de livraison</span>
                    </div>
                    <p className="text-green-700 text-sm">
                      <strong>{
                        selectedSavedAddress 
                          ? `${selectedSavedAddress.district || ''}${selectedSavedAddress.district ? ', ' : ''}${selectedSavedAddress.city}, ${selectedSavedAddress.country}`
                          : shippingAddress.district
                            ? `${shippingAddress.district}, ${shippingAddress.city}, ${shippingAddress.country}`
                            : `${shippingAddress.city}, ${shippingAddress.country}`
                      }</strong>
                    </p>
                    {(shippingAddress.city || selectedSavedAddress?.city) && 
                     !(shippingAddress.district || selectedSavedAddress?.district) && 
                     villesData[shippingAddress.city || selectedSavedAddress?.city]?.length > 0 && (
                      <p className="text-amber-700 text-xs mt-2">
                        ⚠️ Un quartier est recommandé pour cette ville
                      </p>
                    )}
                  </div>
                  
                  {/* Frais de livraison */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-600">🚚</span>
                      <span className="font-medium text-blue-800">Frais de livraison ou expédition</span>
                    </div>
                    <span className="text-lg font-bold text-blue-900">{formatDeliveryCost(deliveryCost)} XAF</span>
                  </div>
                  
                  {/* Informations de zone */}
                  {deliveryZones[shippingAddress.city || selectedSavedAddress?.city] && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <div className="text-sm text-blue-700">
                        <span className="font-medium">{deliveryZones[shippingAddress.city || selectedSavedAddress?.city].name}</span>
                        <span className="ml-2">• Livraison en 2-5 jours ouvrés</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Section Commentaire - Section séparée */}
            <div className="bg-white p-6 rounded-xl shadow-md mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">4</span>
                  </div>
                  <h2 className="text-lg font-semibold">Commentaire sur votre commande(optionnel)</h2>
                </div>
                <button
                  onClick={() => setIsCommentSectionExpanded(!isCommentSectionExpanded)}
                  className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors duration-200"
                >
                  <span>{isCommentSectionExpanded ? 'Réduire' : 'Ajouter un commentaire'}</span>
                  <ChevronDown 
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isCommentSectionExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
              
              {/* Contenu de la section commentaire - conditionnellement affiché */}
              {isCommentSectionExpanded && (
                <div className="space-y-3 animate-in slide-in-from-top-2 duration-200">
                  <textarea
                    placeholder="Laissez un message concernant votre commande (optionnel)..."
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                    rows="4"
                    maxLength="500"
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                  />
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>Ex: Livraison en matinée, instructions spéciales, etc.</span>
                    <span className="text-right">
                      {orderNote?.length || 0}/500 caractères
                    </span>
                  </div>
                </div>
              )}
              
              {/* Indicateur si un commentaire existe déjà */}
              {!isCommentSectionExpanded && orderNote && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">💬 Commentaire ajouté :</span> 
                    <span className="ml-2 text-blue-600">
                      {orderNote.length > 100 ? `${orderNote.substring(0, 100)}...` : orderNote}
                    </span>
                  </p>
                  <button
                    onClick={() => setIsCommentSectionExpanded(true)}
                    className="text-xs text-blue-600 hover:text-blue-800 underline mt-1"
                  >
                    Voir/modifier le commentaire
                  </button>
                </div>
              )}
            </div>
            
            {/* Boutons de navigation pour l'étape 2 */}
            <div className="flex justify-between mt-8">
              <button
                onClick={prevStep}
                className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-all flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Retour au panier</span>
              </button>
              <button
                onClick={nextStep}
                disabled={!isAddressValid()}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  isAddressValid() 
                    ? 'bg-primary text-white hover:bg-primary/90' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span>Continuer vers le paiement</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
              </>
            )}
            
            {/* Étape 3: Méthode de paiement */}
            {currentStep === 3 && (
              <>
                {/* Header pour l'étape 3 */}
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
                    Méthode de paiement
                  </h1>
                  <p className="text-gray-600 text-lg">Choisissez comment vous souhaitez payer</p>
                </div>
                
                <div className="bg-white p-6 rounded-xl shadow-md mb-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-sm">3</span>
                    </div>
                    <h2 className="text-lg font-semibold">Méthode de paiement</h2>
                  </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                {/* Paiement à la livraison */}
                <button
                  onClick={() => setPaymentMethod('cash')}
                  className={`p-4 rounded-lg border transition-all ${
                    paymentMethod === 'cash' 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2">
                      <span className="text-white font-bold text-xl">$</span>
                    </div>
                    <span className="font-medium text-gray-900">Paiement à la livraison</span>
                    <span className="text-xs text-gray-500 mt-1">Paiement à la livraison</span>
                  </div>
                </button>
                
                {/* Mobile Money */}
                <button
                  onClick={() => setPaymentMethod('mobile')}
                  className={`p-4 rounded-lg border transition-all ${
                    paymentMethod === 'mobile' 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="flex items-center gap-2 mb-2">
                      <img 
                        src="/paiments/mtn.jpeg" 
                        alt="MTN Mobile Money" 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <img 
                        src="/paiments/om.png" 
                        alt="Orange Money" 
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    </div>
                    <span className="font-medium text-gray-900">Mobile Money</span>
                    <span className="text-xs text-gray-500 mt-1">MTN, Orange Money</span>
                  </div>
                </button>

                {/* Carte bancaire */}
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-lg border transition-all ${
                    paymentMethod === 'card' 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mb-2">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-medium text-gray-900">Carte bancaire</span>
                    <span className="text-xs text-gray-500 mt-1">Visa, Mastercard</span>
                  </div>
                </button>

                {/* Transfert bancaire - Temporairement désactivé */}
                {/* <button
                  onClick={() => setPaymentMethod('bank_transfer')}
                  className={`p-4 rounded-lg border transition-all ${
                    paymentMethod === 'bank_transfer' 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mb-2">
                      <span className="text-white font-bold text-lg">🏦</span>
                    </div>
                    <span className="font-medium text-gray-900">Transfert bancaire</span>
                    <span className="text-xs text-gray-500 mt-1">Virement bancaire</span>
                  </div>
                </button> */}

                {/* Neero Pay - Temporairement désactivé */}
                {/* <button
                  onClick={() => setPaymentMethod('neero_pay')}
                  className={`p-4 rounded-lg border transition-all ${
                    paymentMethod === 'neero_pay' 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-2">
                      <span className="text-white font-bold text-lg">N</span>
                    </div>
                    <span className="font-medium text-gray-900">Neero Pay</span>
                    <span className="text-xs text-gray-500 mt-1">Paiement instantané</span>
                  </div>
                </button> */}

                {/* Crypto (optionnel) - Temporairement désactivé */}
                {/* <button
                  onClick={() => setPaymentMethod('crypto')}
                  className={`p-4 rounded-lg border transition-all ${
                    paymentMethod === 'crypto' 
                      ? 'border-primary bg-primary/10 shadow-md' 
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mb-2">
                      <span className="text-white font-bold text-lg">₿</span>
                    </div>
                    <span className="font-medium text-gray-900">Cryptomonnaie</span>
                    <span className="text-xs text-gray-500 mt-1">Bitcoin, USDT</span>
                  </div>
                </button> */}
              </div>
              
              {/* Formulaire de paiement conditionnel */}
              {paymentMethod === 'mobile' && (
                  <div className="space-y-3">
                    {/* Guide "Comment ça marche ?" */}
                    <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <h4 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
                      Comment ça marche  <span className="text-lg">❓</span>
                        
                      </h4>
                      <div className="space-y-3 text-sm ">
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-amber-800">1 -</span>
                          <div className="flex-1">
                            <span>Entrez votre numéro Orange ou MTN Money :</span>
                            <div className="mt-2">
                              <CheckoutPhoneInput
                                value={payerPhone}
                                onChange={handlePayerPhoneChange}
                                onBlur={(e) => handlePayerPhoneValidation(e.target.value.length >= 9, e.target.value)}
                                name="payerPhone"
                                placeholder="Entrez le numéro de téléphone"
                              />
                              {payerPhone && !isPayerPhoneValid && (
                                <p className="text-xs text-red-500 mt-1">
                                  Veuillez entrer un numéro de téléphone valide
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-amber-800">2 -</span>
                          <span>Ensuite cliquez sur le bouton valider la commande</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-amber-800">3 -</span>
                          <span>Un message de confirmation sera envoyé à ce numéro pour le paiement. Continuez en entrant votre code secret.</span>
                        </div>
                      </div>
                      
                      <div className="mt-3 p-3 bg-amber-100 border border-amber-300 rounded-lg">
                        <p className="text-xs text-amber-800 font-medium mb-2">
                          �� Si vous n'avez pas reçu de message :
                        </p>
                        <div className="space-y-1 text-xs text-amber-700">
                          <p>• <strong>Orange :</strong> Composer le <code className="bg-amber-200 px-1 py-0.5 rounded">#150#</code></p>
                          <p>• <strong>MTN :</strong> Composer le <code className="bg-amber-200 px-1 py-0.5 rounded">*126#</code></p>
                        </div>
                        <p className="text-xs text-amber-700 mt-2">
                          Pour des raisons de sécurité, rassurez-vous bien que le nom de l'initiateur de cette transaction soit bel et bien <strong>leCastor</strong>.
                        </p>
                      </div>
                    </div>
                  </div>
            
              )}
              
              {paymentMethod === 'cash' && (
                <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                  <h3 className="text-md font-semibold text-green-800 mb-3 flex items-center gap-2">
                    <span className="text-lg">💰</span>
                    Paiement à la livraison
                  </h3>
                  <div className="space-y-4">
                    <p className="text-sm text-green-700">
                      Payez en espèces directement à notre livreur lors de la réception de votre commande.
                    </p>
                    
                    {/* Informations de paiement simplifiées */}
                    <div className="bg-white p-4 rounded-lg border border-green-200">
                      <div className="space-y-3">
                      
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Délai de livraison :</span>
                          <span className="text-gray-900">2-5 jours ouvrés</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Carte bancaire */}
              {paymentMethod === 'card' && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="text-md font-semibold text-blue-800 mb-3 flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Paiement par carte bancaire
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm text-blue-700">
                      Entrez vos informations de carte bancaire pour un paiement sécurisé via Neero.
                    </p>
                    
                    {/* Formulaire de carte bancaire */}
                    <div className="bg-white p-4 rounded-lg border border-blue-200">
                      <div className="space-y-4">
                        {/* Numéro de carte */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Numéro de carte *
                          </label>
                          <input
                            type="text"
                            placeholder="1234 5678 9012 3456"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            maxLength="19"
                            onInput={(e) => {
                              let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
                              let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                              e.target.value = formattedValue;
                            }}
                          />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          {/* Date d'expiration */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Date d'expiration *
                            </label>
                            <input
                              type="text"
                              placeholder="MM/AA"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              maxLength="5"
                              onInput={(e) => {
                                let value = e.target.value.replace(/\D/g, '');
                                if (value.length >= 2) {
                                  value = value.substring(0, 2) + '/' + value.substring(2, 4);
                                }
                                e.target.value = value;
                              }}
                            />
                          </div>
                          
                          {/* CVV */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              CVV *
                            </label>
                            <input
                              type="text"
                              placeholder="123"
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              maxLength="4"
                              onInput={(e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                              }}
                            />
                          </div>
                        </div>
                        
                        {/* Nom du titulaire */}
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Nom du titulaire *
                          </label>
                          <input
                            type="text"
                            placeholder="Jean Dupont"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            onInput={(e) => {
                              e.target.value = e.target.value.toUpperCase();
                            }}
                          />
                        </div>
                        
                        {/* Types de cartes acceptées */}
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-600">Cartes acceptées :</span>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">VISA</div>
                            <div className="w-8 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">MC</div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-blue-600">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Paiement 100% sécurisé SSL</span>
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Chiffrement des données</span>
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Confirmation immédiate</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Transfert bancaire - Temporairement désactivé */}
              {/* {paymentMethod === 'bank_transfer' && (
                <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h3 className="text-md font-semibold text-purple-800 mb-3 flex items-center gap-2">
                    <span className="text-lg">🏦</span>
                    Transfert bancaire
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm text-purple-700">
                      Effectuez un virement bancaire vers notre compte. Vous recevrez les détails bancaires après validation.
                    </p>
                    
                    <div className="bg-white p-4 rounded-lg border border-purple-200">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Votre banque *
                          </label>
                          <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                            <option value="">Sélectionnez votre banque</option>
                            <option value="afriland">Afriland First Bank</option>
                            <option value="bicec">BICEC (Banque Internationale du Cameroun)</option>
                            <option value="scb">Standard Chartered Bank</option>
                            <option value="societe_generale">Société Générale Cameroun</option>
                            <option value="uba">United Bank for Africa (UBA)</option>
                            <option value="ecobank">Ecobank Cameroun</option>
                            <option value="commercial_bank">Commercial Bank of Cameroon</option>
                            <option value="national_credit">National Credit Bank</option>
                            <option value="citibank">Citibank Cameroun</option>
                            <option value="other">Autre</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Numéro de compte (optionnel)
                          </label>
                          <input
                            type="text"
                            placeholder="Votre numéro de compte"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          <p className="text-xs text-gray-500 mt-1">Pour faciliter le suivi du virement</p>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email pour confirmation (optionnel)
                          </label>
                          <input
                            type="email"
                            placeholder="votre.email@example.com"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          <p className="text-xs text-gray-500 mt-1">Pour recevoir la confirmation de réception</p>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Message pour le virement (optionnel)
                          </label>
                          <textarea
                            rows="2"
                            placeholder="Référence de votre commande..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                            maxLength="100"
                          />
                          <p className="text-xs text-gray-500 mt-1">Maximum 100 caractères</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border border-purple-200">
                      <h4 className="text-sm font-semibold text-purple-800 mb-3">Informations de virement</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Montant à virer :</span>
                          <span className="font-bold text-purple-800">{formatPriceDisplay(totalWithDelivery)} XAF</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Référence :</span>
                          <span className="font-mono text-purple-800">{orderId || 'Commande-' + Date.now()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Délai de traitement :</span>
                          <span className="text-purple-800">1-3 jours ouvrés</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-purple-600">
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                      <span>Virement sécurisé</span>
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                      <span>Confirmation automatique</span>
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                      <span>Suivi en temps réel</span>
                    </div>
                  </div>
                </div>
              )} */}

              {/* Neero Pay - Temporairement désactivé */}
              {/* {paymentMethod === 'neero_pay' && (
                <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
                  <h3 className="text-md font-semibold text-blue-800 mb-3 flex items-center gap-2">
                    <span className="w-6 h-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-xs">N</span>
                    </span>
                    Neero Pay - Paiement instantané
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm text-blue-700">
                      Paiement instantané et sécurisé via la plateforme Neero. Aucune configuration supplémentaire requise.
                    </p>
                    
                    <div className="bg-white p-4 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                          <CreditCard className="w-6 h-6 text-white" />
                            </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 mb-1">Carte virtuelle Neero</h4>
                          <p className="text-sm text-gray-600 mb-2">
                            Paiement instantané avec votre carte virtuelle Neero intégrée
                          </p>
                          <div className="flex items-center gap-4 text-xs text-blue-600">
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                              Paiement instantané
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                              100% sécurisé
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                              Confirmation immédiate
                            </span>
                            </div>
                          </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Montant</div>
                          <div className="font-bold text-blue-800">{formatPriceDisplay(totalWithDelivery)} XAF</div>
                            </div>
                            </div>
                          </div>
                    
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="text-sm font-semibold text-blue-800 mb-2">Comment fonctionne Neero Pay ?</h4>
                      <div className="space-y-2 text-xs text-blue-700">
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-blue-800">1.</span>
                          <span>Cliquez sur "Valider la commande" pour lancer le paiement</span>
                            </div>
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-blue-800">2.</span>
                          <span>Vous serez redirigé vers la plateforme Neero sécurisée</span>
                            </div>
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-blue-800">3.</span>
                          <span>Confirmez le paiement avec votre carte virtuelle Neero</span>
                          </div>
                        <div className="flex items-start gap-2">
                          <span className="font-bold text-blue-800">4.</span>
                          <span>Recevez la confirmation immédiate de votre commande</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border border-blue-200">
                      <h4 className="text-sm font-semibold text-blue-800 mb-2">Sécurité Neero Pay</h4>
                      <div className="space-y-2 text-xs text-blue-700">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          <span>Chiffrement SSL 256-bit</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          <span>Certification PCI DSS</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          <span>Authentification 3D Secure</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          <span>Protection contre la fraude</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-blue-600">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Paiement instantané</span>
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>100% sécurisé</span>
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <span>Confirmation immédiate</span>
                    </div>
                  </div>
                </div>
              )} */}

              {/* Cryptomonnaie - Temporairement désactivé */}
              {/* {paymentMethod === 'crypto' && (
                <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h3 className="text-md font-semibold text-orange-800 mb-3 flex items-center gap-2">
                    <span className="text-lg">₿</span>
                    Paiement en cryptomonnaie
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm text-orange-700">
                      Paiement sécurisé en cryptomonnaie via Neero. Le montant sera calculé au taux de change en temps réel.
                    </p>
                    
                    <div className="bg-white p-4 rounded-lg border border-orange-200">
                      <h4 className="text-sm font-semibold text-orange-800 mb-3">Choisissez votre cryptomonnaie</h4>
                      <div className="space-y-3">
                        <label className="flex items-center p-3 border border-orange-200 rounded-lg hover:bg-orange-50 cursor-pointer transition-colors">
                          <input
                            type="radio"
                            name="cryptoMethod"
                            value="bitcoin"
                            className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                          />
                          <div className="ml-3 flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">₿</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">Bitcoin (BTC)</div>
                              <div className="text-xs text-gray-500">Cryptomonnaie originale et la plus populaire</div>
                            </div>
                            <div className="ml-auto text-xs text-orange-600 font-medium">
                              ~0.000023 BTC
                            </div>
                          </div>
                        </label>
                        
                        <label className="flex items-center p-3 border border-orange-200 rounded-lg hover:bg-orange-50 cursor-pointer transition-colors">
                          <input
                            type="radio"
                            name="cryptoMethod"
                            value="usdt"
                            className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                          />
                          <div className="ml-3 flex items-center gap-3">
                            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">💎</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">USDT (Tether)</div>
                              <div className="text-xs text-gray-500">Stablecoin indexé sur le dollar américain</div>
                            </div>
                            <div className="ml-auto text-xs text-orange-600 font-medium">
                              ~{formatPriceDisplay(totalWithDelivery / 600)} USDT
                            </div>
                          </div>
                        </label>
                        
                        <label className="flex items-center p-3 border border-orange-200 rounded-lg hover:bg-orange-50 cursor-pointer transition-colors">
                          <input
                            type="radio"
                            name="cryptoMethod"
                            value="ethereum"
                            className="w-4 h-4 text-orange-600 border-gray-300 focus:ring-orange-500"
                          />
                          <div className="ml-3 flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">Ξ</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">Ethereum (ETH)</div>
                              <div className="text-xs text-gray-500">Plateforme blockchain pour contrats intelligents</div>
                            </div>
                            <div className="ml-auto text-xs text-orange-600 font-medium">
                              ~0.00089 ETH
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-lg border border-orange-200">
                      <h4 className="text-sm font-semibold text-orange-800 mb-2">Taux de change en temps réel</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Montant XAF :</span>
                          <span className="font-bold text-orange-800">{formatPriceDisplay(totalWithDelivery)} XAF</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Taux BTC :</span>
                          <span className="text-orange-800">1 BTC = ~26,000,000 XAF</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Taux USDT :</span>
                          <span className="text-orange-800">1 USDT = ~600 XAF</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Dernière mise à jour :</span>
                          <span className="text-orange-800">{new Date().toLocaleTimeString('fr-FR')}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <h4 className="text-sm font-semibold text-yellow-800 mb-2">⚠️ Informations importantes</h4>
                      <div className="space-y-1 text-xs text-yellow-700">
                        <p>• Les taux de change peuvent varier rapidement</p>
                        <p>• Confirmation blockchain : 10-30 minutes</p>
                        <p>• Frais de réseau inclus dans le calcul</p>
                        <p>• Paiement irréversible une fois confirmé</p>
                        <p>• Double-vérifiez l'adresse de destination</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-orange-600">
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      <span>Paiement décentralisé</span>
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      <span>Taux temps réel</span>
                      <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                      <span>Sécurisé blockchain</span>
                    </div>
                  </div>
                </div>
              )} */}
              
              {/* Section Coupon */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-md font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-primary" />
                  Code promo / Coupon
                </h3>
                
                {!appliedCoupon ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        placeholder="Entrez votre code promo"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                      />
                      <button
                        onClick={handleApplyCoupon}
                        disabled={isApplyingCoupon || !couponCode.trim()}
                        className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isApplyingCoupon ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Vérification...
                          </>
                        ) : (
                          'Appliquer'
                        )}
                      </button>
                    </div>
                    
                    {couponError && (
                      <div className="text-sm text-red-600 bg-red-50 p-2 rounded-lg border border-red-200">
                        {couponError}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                          <Tag className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-green-800">Coupon appliqué !</p>
                          <p className="text-sm text-green-600">
                            {appliedCoupon.type === 'Pourcentage' 
                              ? `Réduction de ${appliedCoupon.discount}`
                              : `Réduction de ${formatPriceDisplay(appliedCoupon.discount)} XAF`
                            }
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleRemoveCoupon}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Retirer
                      </button>
                    </div>
                    
                    {couponSuccess && (
                      <div className="text-sm text-green-600 bg-green-50 p-2 rounded-lg border border-green-200">
                        {couponSuccess}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              {/* Récapitulatif des coûts */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-md font-semibold text-gray-800 mb-3">Récapitulatif des coûts</h3>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sous-total des articles</span>
                    <span className="font-medium">{formatPriceDisplay(totalAmount)} XAF</span>
                  </div>
                  {(shippingAddress.city || selectedSavedAddress) && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Frais de livraison</span>
                      <span className="font-medium">{formatDeliveryCost(deliveryCost)} XAF</span>
                    </div>
                  )}
                  {appliedCoupon && (
                    <div className="flex justify-between items-center text-green-600">
                      <span>Réduction coupon</span>
                      <span className="font-medium">-{formatCouponAmount(couponDiscount)} XAF</span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-2 mt-2">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-gray-800">Total à payer</span>
                      <span className="font-bold text-primary">{formatPriceDisplay(totalWithDelivery)} XAF</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Indicateur de statut du paiement */}
              {paymentStatus === 'processing' && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <div>
                      <p className="text-blue-800 font-medium">Traitement en cours...</p>
                      <p className="text-sm text-blue-600">Création de votre commande et initialisation du paiement</p>
                    </div>
                  </div>
                </div>
              )}

              {paymentStatus === 'success' && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-green-800 font-medium">Paiement effectué avec succès !</p>
                      <p className="text-sm text-green-600">Redirection vers vos commandes...</p>
                    </div>
                  </div>
                </div>
              )}

              {paymentStatus === 'failed' && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
                      <XCircle className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <p className="text-red-800 font-medium">Échec du paiement</p>
                      <p className="text-sm text-red-600">Redirection vers vos commandes...</p>
                    </div>
                  </div>
                </div>
              )}

            </div>
            
            {/* Boutons de navigation pour l'étape 3 */}
            <div className="flex justify-between mt-8">
              <button
                onClick={prevStep}
                className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-all flex items-center gap-2"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Retour à l'adresse</span>
              </button>
              <button
                onClick={nextStep}
                disabled={!isPaymentMethodValid()}
                className={`px-6 py-3 rounded-lg transition-all flex items-center gap-2 ${
                  isPaymentMethodValid()
                    ? 'bg-primary text-white hover:bg-primary/90'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span>Continuer vers la confirmation</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            {/* Message d'erreur pour l'étape 3 */}
            {!isPaymentMethodValid() && (
              <div className="mt-4 text-center text-red-500 font-semibold">
                {!paymentMethod && "Veuillez sélectionner une méthode de paiement"}
                {paymentMethod === 'mobile' && !isPayerPhoneValid && "Veuillez saisir un numéro de téléphone valide"}
              </div>
            )}
              </>
            )}
            
            {/* Étape 4: Confirmation */}
            {currentStep === 4 && (
              <>
                {/* Header pour l'étape 4 */}
                <div className="text-center mb-8">
                  <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">
                    Confirmation de commande
                  </h1>
                  <p className="text-gray-600 text-lg">Vérifiez les détails avant de finaliser</p>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Récapitulatif des articles */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Articles commandés</h3>
                    <div className="space-y-4">
                      {validCartItems.length > 0 ? validCartItems.map((item, idx) => {
                        const isProductLoaded = item.product && item.product.name;
                        
                        return (
                           <div key={`${item.product?._id || idx}-${item.variantId || ''}`} className="p-4 bg-gradient-to-r from-amber-50/50 to-orange-50/50 rounded-xl border border-amber-200/50">
                             <div className="flex  items-center space-x-2">
                               {/* Colonne 1: Image, nom du produit et prix unitaire */}
                               <div className="flex items-center gap-3">
                                 <div className="relative flex-shrink-0 w-16 h-16 overflow-hidden rounded-lg border-2 border-amber-200/50 bg-white">
                                   <img
                                     src={
                                       item.product &&
                                       item.product.images &&
                                       item.product.images.length > 0 &&
                                       item.product.images[0] !== ""
                                         ? item.product.images[0]
                                         : "https://dummyimage.com/150x150/d9d9d9/555555"
                                     }
                                     alt={item.product?.name || 'Produit'}
                                     className="w-full h-full object-cover object-center"
                                     onError={(e) => {
                                       e.currentTarget.onerror = null;
                                       e.currentTarget.src = "https://dummyimage.com/150x150/d9d9d9/555555";
                                     }}
                              />
                            </div>
                                 <div className="">
                                   <h4 className="font-semibold text-gray-900 text-sm truncate">
                                {isProductLoaded ? item.product.name : 'Chargement...'}
                              </h4>
                                   <p className="text-xs text-gray-500">
                                     Quantité: <span className="font-medium">{item.quantity}</span>
                                   </p>
                                   <p className="text-xs text-gray-500"> Prix unitaire: <span className="font-bold text-primary">{formatPriceDisplay(item.unitPrice ?? 0)} XAF</span></p>
                                 </div>
                               </div>
                               {/* Colonne 3: Total */}
                               <div className="text-center">
                                 <p className="text-xs text-gray-500 font-medium mb-1">Total</p>
                                 <p className="text-lg font-bold text-secondary">{formatPriceDisplay((item.unitPrice ?? 0) * (item.quantity ?? 1))} XAF</p>
                               </div>
                            </div>
                          </div>
                        );
                      }) : (
                        <div className="text-center py-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                          <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                          <p className="text-gray-500 text-lg">Aucun article dans votre panier</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Récapitulatif des informations */}
                  <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Informations de livraison</h3>
                    <div className="space-y-3">
                      <div>
                        <span className="font-medium text-gray-700">Ville:</span>
                        <span className="ml-2 text-gray-900">{shippingAddress.city}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Quartier:</span>
                        <span className="ml-2 text-gray-900">{shippingAddress.district || 'Non spécifié'}</span>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Téléphone:</span>
                        <span className="ml-2 text-gray-900">{shippingAddress.phone}</span>
                      </div>
                      {shippingAddress.emergencyContact && (
                        <div>
                          <span className="font-medium text-gray-700">Contact d'urgence:</span>
                          <span className="ml-2 text-gray-900">{shippingAddress.emergencyContact}</span>
                        </div>
                      )}
                      {orderNote && (
                        <div>
                          <span className="font-medium text-gray-700">Note:</span>
                          <span className="ml-2 text-gray-900">{orderNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">Méthode de paiement</h3>
                      <div className="flex items-center gap-3">
                        {paymentMethod === 'cash' && (
                          <>
                            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">$</span>
                            </div>
                            <span className="font-medium text-gray-900">Paiement à la livraison</span>
                          </>
                        )}
                        {paymentMethod === 'mobile' && (
                          <>
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                              <Phone className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">Mobile Money</span>
                              {payerPhone && (
                                <span className="text-sm text-gray-600">Numéro: {payerPhone}</span>
                              )}
                            </div>
                          </>
                        )}
                        {paymentMethod === 'card' && (
                          <>
                            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                              <CreditCard className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">Carte bancaire</span>
                              {payerPhone && (
                                <span className="text-sm text-gray-600">Numéro: {payerPhone}</span>
                              )}
                            </div>
                          </>
                        )}
                        {paymentMethod === 'bank_transfer' && (
                          <>
                            <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">🏦</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">Transfert bancaire</span>
                              {payerPhone && (
                                <span className="text-sm text-gray-600">Numéro: {payerPhone}</span>
                              )}
                            </div>
                          </>
                        )}
                        {paymentMethod === 'neero_pay' && (
                          <>
                            <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">N</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">Neero Pay</span>
                              {payerPhone && (
                                <span className="text-sm text-gray-600">Numéro: {payerPhone}</span>
                              )}
                            </div>
                          </>
                        )}
                        {paymentMethod === 'crypto' && (
                          <>
                            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold text-sm">₿</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium text-gray-900">Cryptomonnaie</span>
                              {payerPhone && (
                                <span className="text-sm text-gray-600">Numéro: {payerPhone}</span>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Sous-total:</span>
                          <span className="font-medium">{formatPriceDisplay(totalAmount)} XAF</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Livraison:</span>
                          <span className="font-medium">{formatDeliveryCost(deliveryCost)} XAF</span>
                        </div>
                        {appliedCoupon && (
                          <div className="flex justify-between text-green-600">
                            <span>Réduction coupon:</span>
                            <span className="font-medium">-{formatCouponAmount(couponDiscount)} XAF</span>
                          </div>
                        )}
                        <div className="flex justify-between text-lg font-bold text-primary">
                          <span>Total:</span>
                          <span>{formatPriceDisplay(totalWithDelivery)} XAF</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Boutons de navigation pour l'étape 4 */}
                <div className="flex justify-between mt-8">
                  <button
                    onClick={prevStep}
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-all flex items-center gap-2"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Retour au paiement</span>
                  </button>
                  <button
                    onClick={handlePay}
                    disabled={!isPaymentValid() || isPaying || validCartItems.length === 0}
                    className={`px-8 py-3 rounded-lg transition-all flex items-center gap-2 text-lg font-medium ${
                      !isPaymentValid() || isPaying || validCartItems.length === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-primary text-white hover:bg-primary/90 shadow-lg'
                    }`}
                  >
                    <span>{isPaying ? 'Validation en cours...' : 'Valider la commande'}</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                
                {/* Message d'erreur pour l'étape 4 */}
                {error && (
                  <div className="mt-4 text-center text-red-500 font-semibold">
                    {error}
                  </div>
                )}
                
                {/* Debug pour le bouton de validation */}
                {!isPaymentValid() && (
                  <div className="mt-4 text-center text-orange-600 text-sm">
                    {!isAddressValid() && "Adresse de livraison incomplète"}
                    {isAddressValid() && paymentMethod === 'mobile' && !isPayerPhoneValid && "Numéro de téléphone de paiement requis"}
                    {isAddressValid() && paymentMethod !== 'mobile' && validCartItems.length === 0 && "Aucun article valide dans le panier"}
                  </div>
                )}
              </>
            )}
          </div>
        </div>



      </div>

      {/* Modal de paiement intégré */}
      <NeeroPayModal
        isOpen={showPaymentModal}
        onClose={handlePaymentModalClose}
        paymentData={currentPaymentData}
        onSuccess={handlePaymentSuccess}
        onError={handlePaymentError}
      />
    </div>
  );
};
export default CheckoutPage;
