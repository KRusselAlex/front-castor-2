// import "./Headers.css";
import React, { useState, useEffect, useRef } from "react";
import logo from "../../castor_logo.jpg";
import LoginModal from "../Login/login";
import ModalAuth from "../auth/ModalAuth.js";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import SelectInput from "../ui/SelectInput";
import {
  Menu,
  Search,
  ShoppingBag,
  X,
  User,
  Facebook,
  Instagram,
  Mail,
  Watch,
  Phone,
  MapPin,
  Heart,
  Bell,
  ChevronDown,
  Gift,
  Truck,
  Clock,
  Headphones,
  ChevronRight,
  Star,
  Percent,
  ShoppingCart,
  Package,
  CreditCard,
  UserCircle,
  HelpCircle,
} from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import CartPage from "../../pages/CartPage/CartPage";
import { fetchProductsThunk } from "../../store/productSlice";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategoriesAsync } from "../../store/categorySlice";
import { useNavigate } from "react-router-dom";
import useAuth from "../../Hooks/useAuth";
import UserMenu from "./UserMenu";
import LanguageSelector from "./LanguageSelector.js";

function Headers() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showCategoriesDropdown, setShowCategoriesDropdown] = useState(false);
  const [showNavigationDropdown, setShowNavigationDropdown] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDevise, setSelectedDevise] = useState("USD");
  const [selectedLanguage, setSelectedLanguage] = useState("EN");
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [showSearchModal, setShowSearchModal] = useState(false);

  const { user, logout } = useAuth();
  // console.log("le user", user);
  const cartItems = useSelector((state) => state.cart.items) || [];
  const totalItems = cartItems.length;
  const dispatch = useDispatch();
  const devise = [
    { value: "FCFA", label: "XAF" },
    { value: "USD", label: "Dollar" },
    { value: "EURO", label: "EURO" },
  ];

  const langue = [
    { value: "FR", label: "Français" },
    { value: "EN", label: "Anglais" },
  ];
  const navigate = useNavigate();

  const categoriesRef = useRef(null);
  const searchButtonRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        categoriesRef.current &&
        !categoriesRef.current.contains(event.target)
      ) {
        setShowCategoriesDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Écouter l'événement pour ouvrir automatiquement la modale de connexion
  useEffect(() => {
    const handleOpenAuthModal = (event) => {
      setIsModalOpen(true);
    };

    window.addEventListener('openAuthModal', handleOpenAuthModal);
    return () => {
      window.removeEventListener('openAuthModal', handleOpenAuthModal);
    };
  }, []);

  useEffect(() => {
    // Vérifie si on arrive sur la page d'accueil avec le paramètre scroll
    const queryParams = new URLSearchParams(window.location.search);
    const shouldScroll = queryParams.get("scroll");
    if (shouldScroll === "flash-sale") {
      // Ajoute un délai pour s'assurer que la page est chargée
      setTimeout(() => {
        const flashSaleSection = document.getElementById("flash-sale");
        if (flashSaleSection) {
          flashSaleSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 500); // Délai de 500ms
    }
  }, []);

  // Détecter les paramètres URL pour ouvrir ModalAuth avec le formulaire de réinitialisation
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const modal = queryParams.get("modal");
    const token = queryParams.get("token");
    
    if (modal === "reset-password" && token) {
      // Stocker les paramètres dans localStorage pour ModalAuth
      localStorage.setItem('resetPasswordToken', token);
      // Ouvrir ModalAuth avec le formulaire de réinitialisation
      setIsModalOpen(true);
      // Nettoyer l'URL des paramètres
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  const handleScrollToFlashSale = () => {
    const flashSaleSection = document.getElementById("flash-sale");
    if (flashSaleSection) {
      flashSaleSection.scrollIntoView({ behavior: "smooth" });
    } else {
      // Si on n'est pas sur la page d'accueil, on y va d'abord
      navigate("/?scroll=flash-sale");
    }
  };

  const navigation = [
    {
      name: "Accueil",
      link: "/",
      current: false,
    },
    {
      name: "Tous les produits",
      link: "/products",
      current: false,
    },
    {
      name: "À propos",
      link: "/about",
      current: false,
    },
    {
      name: "Contact",
      link: "/contact",
      current: false,
    },
  ];

  const { products } = useSelector((state) => state.products);

  const { items: categories, status: categoriesStatus } = useSelector(
    (state) => state.categories
  );
  const handleLogoutClick = () => {
    logout({ navigate });
  };
  // console.log("les categories recuperes", categories);

  useEffect(() => {
    dispatch(fetchProductsThunk({}));
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  const filteredProducts = Array.isArray(products)
    ? products.filter((product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];
  // console.log("le contenu de filtre", filteredProducts);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };
  const handleClick = () => {
    navigate("/");
  };

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (windowWidth >= 640) {
      setMobileMenuOpen(false);
      setSearchOpen(false);
      setShowCategoriesDropdown(false);
      setShowNavigationDropdown(false);
    }
  }, [windowWidth]);

  const toggleModal = () => setIsModalOpen(!isModalOpen);
  const toggleCategoriesDropdown = () =>
    setShowCategoriesDropdown(!showCategoriesDropdown);
  const toggleNavigationDropdown = () =>
    setShowNavigationDropdown(!showNavigationDropdown);
  const toggleCart = () => setIsCartOpen(!isCartOpen);
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const toggleSearch = () => setSearchOpen(!searchOpen);
  const toggleSearchModal = () => setShowSearchModal(!showSearchModal);

  const handleDeviseChange = (devise) => setSelectedDevise(devise);
  const handleLanguageChange = (langue) => setSelectedLanguage(langue);

  const handleProductClick = (productId) => {
    setSearchQuery("");
    navigate(`/products/${productId}`);
  };

  const navigateToSubcategory = (parentId, subcategoryId) => {
    setShowCategoriesDropdown(false);
    navigate(`/category/${parentId}/subcategory/${subcategoryId}`);
  };

  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setIsScrolled(latest > 50);
  });

  const getCategoryIcon = (name) => {
    const normalizedName = name.toLowerCase();
    if (
      normalizedName.includes("tech") ||
      normalizedName.includes("électronique")
    )
      return "📱";
    if (normalizedName.includes("mode") || normalizedName.includes("vêtement"))
      return "👕";
    if (normalizedName.includes("maison") || normalizedName.includes("meuble"))
      return "🏠";
    if (normalizedName.includes("sport")) return "⚽";
    if (
      normalizedName.includes("beauté") ||
      normalizedName.includes("cosmétique")
    )
      return "💄";
    if (normalizedName.includes("auto") || normalizedName.includes("voiture"))
      return "🚗";
    if (
      normalizedName.includes("alimentation") ||
      normalizedName.includes("nourriture")
    )
      return "🍽️";
    if (
      normalizedName.includes("jardin") ||
      normalizedName.includes("extérieur")
    )
      return "🌿";
    if (normalizedName.includes("jouet") || normalizedName.includes("jeu"))
      return "🎮";
    if (
      normalizedName.includes("livre") ||
      normalizedName.includes("papeterie")
    )
      return "📚";
    return "📦"; // Icône par défaut
  };

  const getSubcategories = (categoryId) => {
    if (!categories || categories.length === 0) return [];

    const category = categories.find(
      (cat) => cat._id === categoryId || cat.id === categoryId
    );

    if (!category || !category.subcategories) return [];

    return category.subcategories.map((subcat) => ({
      id: subcat.id || subcat._id,
      name: subcat.name,
      count: subcat.productsCount || 0,
    }));
  };

  const getFeaturedProducts = (categoryId) => {
    if (!products || products.length === 0) return [];

    // Trouver les produits appartenant à cette catégorie (max 3)
    const categoryProducts = products
      .filter(
        (product) =>
          product.categories &&
          (product.categories.includes(categoryId) ||
            product.categories[0] === categoryId)
      )
      .slice(0, 3);

    if (categoryProducts.length === 0) {
      // Montrer des produits populaires si aucun produit n'est trouvé pour cette catégorie
      return products
        .filter((product) => product.images && product.images.length > 0)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3)
        .map((product) => ({
          id: product._id,
          name: product.name,
          price: product.price.toLocaleString(),
          image: product.images[0],
        }));
    }

    return categoryProducts.map((product) => ({
      id: product._id,
      name: product.name,
      price: product.price.toLocaleString(),
      image:
        product.images && product.images.length > 0
          ? product.images[0]
          : "/images/placeholder-150.png",
    }));
  };

  return (
    <header className="relative z-20">
      {/* Top Bar */}
      <AnimatePresence>
        {!isScrolled && (
          <motion.div
            initial={{ height: 40, opacity: 1 }}
            animate={{ height: 40, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-[#FFF8DC] text-secondary overflow-hidden hidden sm:block z-20"
          >
            <div className="container mx-auto px-4 h-full flex flex-col sm:flex-row justify-between items-center text-sm">
              <motion.div
                className="flex flex-wrap justify-center sm:justify-start items-center gap-4 sm:gap-6 text-secondary"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <motion.span
                  className="flex items-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                >
                  <Star className="w-4 h-4 text-secondary" />
                  <span className="hidden lg:inline">
                    Meilleurs prix garantis
                  </span>
                </motion.span>
                <motion.span
                  className="flex items-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                >
                  <Truck className="w-4 h-4" />
                  <span className="hidden lg:inline">Livraison rapide</span>
                </motion.span>
                <motion.span
                  className="hidden xl:flex items-center space-x-2"
                  whileHover={{ scale: 1.02 }}
                >
                  <Package className="w-4 h-4" />
                  <span>Retours gratuits</span>
                </motion.span>
              </motion.div>
              <motion.div
                className="flex items-center gap-4 sm:gap-6 mt-2 sm:mt-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Link
                  to="/aide"
                  className="flex items-center space-x-2 hover:scale-105 transition-transform duration-200"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Aide</span>
                </Link>
                <button
                  onClick={handleScrollToFlashSale}
                  className="hover:scale-105 transition-transform duration-200"
                >
                  <span className="hidden md:inline">Promotions</span>
                  <span className="md:hidden">Promos</span>
                </button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header */}
      <motion.div
        className={`bg-white border-b z-30 ${
          isScrolled ? "fixed top-0 left-0 right-0 shadow-lg" : ""
        }`}
        initial={{ y: 0 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Mobile Menu Button - Left */}
            <div className="lg:hidden">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleMobileMenu}
                className="p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
              >
                <Menu className="w-6 h-6 text-secondary" />
              </motion.button>
            </div>

            {/* Navigation Links - Left (Desktop) */}
            <div className="hidden lg:flex items-center space-x-8">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.link}
                  className={({ isActive }) =>
                    `text-gray-800 hover:text-primary transition-colors text-md font-medium tracking-wide ${
                      isActive
                        ? "bg-gradient-brown bg-clip-text text-transparent font-bold border-b-2 border-primary"
                        : ""
                    }`
                  }
                >
                  {item.name}
                </NavLink>
              ))}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleSearchModal}
                ref={searchButtonRef}
                className="p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
              >
                <motion.div
                  animate={{
                    rotate: showSearchModal ? 90 : 0,
                    scale: showSearchModal ? 1.1 : 1,
                  }}
                  transition={{ duration: 0.2, ease: "easeInOut" }}
                >
                  <Search 
                    className={`w-5 h-5 transition-colors duration-200 ${
                      showSearchModal ? "text-primary" : "text-secondary"
                    }`} 
                  />
                </motion.div>
              </motion.button>
            </div>

            {/* Logo - Center */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="flex-shrink-0 px-4 absolute left-1/2 transform -translate-x-1/2 lg:static lg:transform-none"
            >
              <Link to="/">
                <img
                  src={logo}
                  alt="LeCastor"
                  className="h-14 sm:h-18 w-auto"
                />
              </Link>
            </motion.div>

            {/* Desktop Actions - Right */}
            <div className="hidden lg:flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/commandes")}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
              >
                <Package className="w-6 h-6 text-secondary" />
                <div className="text-left">
                  <div className="text-xs text-secondary tracking-wide">
                    Liste
                  </div>
                  <div className="text-sm font-medium tracking-wide">
                    Commandes
                  </div>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/cart')}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
              >
                <div className="relative">
                  <ShoppingCart className="w-6 h-6 text-secondary" />
                  {totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 bg-[#FFD700] text-secondary text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </div>
                <div className="text-left">
                  <div className="text-xs text-secondary tracking-wide">
                    Panier
                  </div>
                  <div className="text-sm font-medium tracking-wide">
                    0.00 XAF
                  </div>
                </div>
              </motion.button>

              <UserMenu
                user={user}
                handleLogoutClick={handleLogoutClick}
                toggleModal={toggleModal}
              />
            </div>

            {/* Mobile Actions - Right */}
            <div className="lg:hidden flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/cart')}
                className="p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
              >
                <div className="relative">
                  <ShoppingCart className="w-6 h-6" />
                  {totalItems > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 bg-[#FFD700] text-secondary text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md"
                    >
                      {totalItems}
                    </motion.span>
                  )}
                </div>
              </motion.button>

              <UserMenu
                user={user}
                handleLogoutClick={handleLogoutClick}
                toggleModal={toggleModal}
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden"
          >
            <div
              className="absolute inset-0 bg-black/50"
              onClick={toggleMobileMenu}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30 }}
              className="absolute inset-y-0 left-0 w-[280px] sm:w-[350px] bg-white shadow-xl"
            >
              {/* Mobile Menu Content */}
              <div className="flex flex-col h-full">
                <div className="p-4 border-b">
                  <div className="flex justify-between items-center">
                    <img src={logo} alt="LeCastor" className="h-8 w-auto" />
                    <button onClick={toggleMobileMenu}>
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {/* Navigation */}
                  <div className="py-2">
                    {navigation.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.link}
                        className={({ isActive }) =>
                          `flex items-center space-x-3 px-4 py-3 hover:bg-[#FFF8DC] transition-colors ${
                            isActive
                              ? "text-secondary font-medium"
                              : "text-gray-600"
                          }`
                        }
                        onClick={toggleMobileMenu}
                      >
                        {item.name}
                      </NavLink>
                    ))}
                  </div>

                  {/* Additional Links */}
                  <div className="border-t py-2">
                    <button
                      onClick={toggleSearchModal}
                      className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-[#FFF8DC] transition-colors w-full text-left"
                    >
                      <Search className="w-5 h-5" />
                      <span>Rechercher</span>
                    </button>
                    <Link
                      to="/aide"
                      className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-[#FFF8DC] transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      <HelpCircle className="w-5 h-5" />
                      <span>Aide</span>
                    </Link>
                    <Link
                      to="/vendre"
                      className="flex items-center space-x-3 px-4 py-3 text-gray-600 hover:bg-[#FFF8DC] transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      <Package className="w-5 h-5" />
                      <span>Vendre</span>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Modal */}
      <ModalAuth
        isModalOpen={isModalOpen}
        toggleModal={toggleModal}
        context={localStorage.getItem('redirectAfterLogin') ? 'protected-route' : 'default'}
      />

      {/* Search Modal */}
      <AnimatePresence>
        {showSearchModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50"
            onClick={toggleSearchModal}
          >
            <motion.div
              initial={{ 
                opacity: 0,
                scale: 0.95,
                y: -5
              }}
              animate={{ 
                opacity: 1,
                scale: 1,
                y: 0
              }}
              exit={{ 
                opacity: 0,
                scale: 0.95,
                y: -5
              }}
              transition={{ 
                duration: 0.15,
                ease: "easeOut"
              }}
              className="absolute bg-white rounded-lg shadow-lg border border-gray-200"
              style={{
                top: searchButtonRef.current 
                  ? searchButtonRef.current.getBoundingClientRect().bottom + 8
                  : 80,
                left: searchButtonRef.current 
                  ? searchButtonRef.current.getBoundingClientRect().left - 150
                  : '50%',
                width: '320px',
                transform: searchButtonRef.current ? 'none' : 'translateX(-50%)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-3">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    className="w-full px-3 py-2 pl-9 pr-3 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-gray-50 focus:bg-white transition-colors text-sm"
                    autoFocus
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>

                {searchQuery && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.15 }}
                    className="mt-2 max-h-64 overflow-y-auto"
                  >
                    {/* Résultats de recherche */}
                    {filteredProducts.length > 0 && (
                      <div className="mb-2">
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 px-1">
                          Produits ({filteredProducts.length})
                        </h3>
                        <div className="space-y-1">
                          {filteredProducts.slice(0, 3).map((product, index) => (
                            <motion.div
                              key={product._id}
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.03 }}
                              whileHover={{ backgroundColor: "#FFF8DC" }}
                              onClick={() => {
                                handleProductClick(product._id);
                                toggleSearchModal();
                              }}
                              className="flex items-center space-x-2 p-2 rounded cursor-pointer transition-colors"
                            >
                              <img
                                src={product.images && product.images[0] ? product.images[0] : "/images/placeholder-32.png"}
                                alt={product.name}
                                className="w-8 h-8 object-cover rounded"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-gray-900 text-sm truncate">
                                  {product.name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {product.price?.toLocaleString()} XAF
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Recherche dans les catégories */}
                    {categories && categories.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 px-1">
                          Catégories
                        </h3>
                        <div className="space-y-1">
                          {categories
                            .filter((category) =>
                              category.name.toLowerCase().includes(searchQuery.toLowerCase())
                            )
                            .slice(0, 2)
                            .map((category, index) => (
                              <motion.div
                                key={category._id}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: (filteredProducts.length > 0 ? 0.1 : 0) + index * 0.03 }}
                                whileHover={{ backgroundColor: "#FFF8DC" }}
                                onClick={() => {
                                  navigate(`/category/${category._id}`);
                                  toggleSearchModal();
                                }}
                                className="flex items-center space-x-2 p-2 rounded cursor-pointer transition-colors"
                              >
                                <div className="w-8 h-8 bg-[#FFF8DC] rounded flex items-center justify-center text-sm">
                                  {getCategoryIcon(category.name)}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="font-medium text-gray-900 text-sm truncate">
                                    {category.name}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {getSubcategories(category._id).length} sous-catégories
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                        </div>
                      </div>
                    )}

                    {filteredProducts.length === 0 && 
                     (!categories || categories.filter(cat => 
                       cat.name.toLowerCase().includes(searchQuery.toLowerCase())
                     ).length === 0) && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-4 text-gray-500"
                      >
                        <Search className="w-6 h-6 mx-auto mb-1 text-gray-300" />
                        <p className="text-xs">Aucun résultat trouvé</p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// const categories = [
//   { name: "Electronics", link: "/electronics" },
//   { name: "Fashion", link: "/fashion" },
//   { name: "Home", link: "/home" },
//   { name: "Toys", link: "/toys" },
// ];

export default Headers;
