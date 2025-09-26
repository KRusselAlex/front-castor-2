// import "./Headers.css";
import React, { useState, useEffect, useRef } from "react";
import logo from "../../castor_logo.jpg";
import LoginModal from "../Login/login";
import ModalAuth from "../auth/ModalAuth.js";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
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
  HelpCircle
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

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setShowCategoriesDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    // Vérifie si on arrive sur la page d'accueil avec le paramètre scroll
    const queryParams = new URLSearchParams(window.location.search);
    const shouldScroll = queryParams.get('scroll');
    if (shouldScroll === 'flash-sale') {
      // Ajoute un délai pour s'assurer que la page est chargée
      setTimeout(() => {
        const flashSaleSection = document.getElementById('flash-sale');
        if (flashSaleSection) {
          flashSaleSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 500); // Délai de 500ms
    }
  }, []);

  const handleScrollToFlashSale = () => {
    const flashSaleSection = document.getElementById('flash-sale');
    if (flashSaleSection) {
      flashSaleSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      // Si on n'est pas sur la page d'accueil, on y va d'abord
      navigate('/?scroll=flash-sale');
    }
  };

  const navigation = [
    {
      name: "Accueil",
      link: "/",
      current: false,
      icon: "🏠"
    },
    {
      name: "Tous les produits",
      link: "/products",
      current: false,
      icon: "🛍️"
    },
    {
      name: "À propos",
      link: "/about",
      current: false,
      icon: "ℹ️"
    },
    {
      name: "Contact",
      link: "/contact",
      current: false,
      icon: "📞"
    },
  ];


  const { products } = useSelector((state) => state.products);


  const { items: categories, status: categoriesStatus } = useSelector((state) => state.categories);
  const handleLogoutClick = () => {
    logout();
  };
  // console.log("les categories recuperes", categories);

  useEffect(() => {
    dispatch(fetchProductsThunk({}));
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  const filteredProducts = Array.isArray(products) ? products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) : [];
  // console.log("le contenu de filtre", filteredProducts);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };
  const handleClick = () => {
    navigate("/")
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
  const toggleCategoriesDropdown = () => setShowCategoriesDropdown(!showCategoriesDropdown);
  const toggleNavigationDropdown = () => setShowNavigationDropdown(!showNavigationDropdown);
  const toggleCart = () => setIsCartOpen(!isCartOpen);
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const toggleSearch = () => setSearchOpen(!searchOpen);

  const handleDeviseChange = (devise) => setSelectedDevise(devise);
  const handleLanguageChange = (langue) => setSelectedLanguage(langue);

  const handleProductClick = (productId) => {
    setSearchQuery('');
    navigate(`/products/${productId}`)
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
    if (normalizedName.includes('tech') || normalizedName.includes('électronique')) return '📱';
    if (normalizedName.includes('mode') || normalizedName.includes('vêtement')) return '👕';
    if (normalizedName.includes('maison') || normalizedName.includes('meuble')) return '🏠';
    if (normalizedName.includes('sport')) return '⚽';
    if (normalizedName.includes('beauté') || normalizedName.includes('cosmétique')) return '💄';
    if (normalizedName.includes('auto') || normalizedName.includes('voiture')) return '🚗';
    if (normalizedName.includes('alimentation') || normalizedName.includes('nourriture')) return '🍽️';
    if (normalizedName.includes('jardin') || normalizedName.includes('extérieur')) return '🌿';
    if (normalizedName.includes('jouet') || normalizedName.includes('jeu')) return '🎮';
    if (normalizedName.includes('livre') || normalizedName.includes('papeterie')) return '📚';
    return '📦'; // Icône par défaut
  };

  const getSubcategories = (categoryId) => {
    if (!categories || categories.length === 0) return [];
    
    const category = categories.find(cat => cat._id === categoryId || cat.id === categoryId);
    
    if (!category || !category.subcategories) return [];
    
    return category.subcategories.map(subcat => ({
      id: subcat.id || subcat._id,
      name: subcat.name,
      count: subcat.productsCount || 0
    }));
  };

  const getFeaturedProducts = (categoryId) => {
    if (!products || products.length === 0) return [];
    
    // Trouver les produits appartenant à cette catégorie (max 3)
    const categoryProducts = products
      .filter(product => 
        product.categories && 
        (product.categories.includes(categoryId) || product.categories[0] === categoryId)
      )
      .slice(0, 3);
    
    if (categoryProducts.length === 0) {
      // Montrer des produits populaires si aucun produit n'est trouvé pour cette catégorie
      return products
        .filter(product => product.images && product.images.length > 0)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3)
        .map(product => ({
          id: product._id,
          name: product.name,
          price: product.price.toLocaleString(),
          image: product.images[0]
        }));
    }
    
    return categoryProducts
      .map(product => ({
        id: product._id,
        name: product.name,
        price: product.price.toLocaleString(),
        image: product.images && product.images.length > 0 
          ? product.images[0] 
          : "https://via.placeholder.com/150"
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
                  <span className="hidden lg:inline">Meilleurs prix garantis</span>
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
                <Link to="/aide" className="flex items-center space-x-2 hover:scale-105 transition-transform duration-200">
                  <HelpCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Aide</span>
                </Link>
                <Link to="/vendre" className="hover:scale-105 transition-transform duration-200">
                  <span className="hidden md:inline">Vendre sur LeCastor</span>
                  <span className="md:hidden">Vendre</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header */}
      <motion.div
        className={`bg-white border-b z-30 ${isScrolled ? 'fixed top-0 left-0 right-0 shadow-lg' : ''}`}
        initial={{ y: 0 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Mobile Menu Button, Logo and Actions */}
            <div className="flex items-center justify-between w-full sm:w-auto gap-4">
              <div className="flex items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleMobileMenu}
                  className="lg:hidden p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
                >
                  <Menu className="w-6 h-6 text-secondary" />
                </motion.button>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="flex-shrink-0"
                >
                  <Link to="/">
                    <img src={logo} alt="LeCastor" className="h-8 sm:h-10 w-auto" />
                  </Link>
                </motion.div>
              </div>

              {/* Mobile Actions */}
              <div className="flex items-center gap-4 lg:hidden">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={toggleCart}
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

            {/* Search Bar - Hidden on Mobile */}
            <div className="hidden lg:flex flex-1 max-w-3xl mx-4 lg:mx-8">
              <motion.div
                className="relative w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Rechercher un produit, une marque..."
                      className="w-full pl-4 pr-12 py-2.5 border-2 border-r-0 border-secondary rounded-l-full focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all duration-200"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                    {searchQuery && (
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-secondary"
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    )}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-6 bg-gradient-brown hover:bg-gradient-brown-reverse text-white rounded-r-full flex items-center justify-center transition-all duration-200"
                  >
                    <Search className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Search Results */}
                <AnimatePresence>
                  {searchQuery && filteredProducts.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="absolute left-0 right-0 top-full mt-2 bg-white rounded-lg shadow-xl border border-gray-200 overflow-hidden z-50"
                    >
                      <div className="max-h-[400px] overflow-y-auto">
                        {filteredProducts.map((product) => (
                          <motion.div
                            key={product._id}
                            whileHover={{ backgroundColor: "#FFF8DC" }}
                            className="p-3 cursor-pointer border-b border-gray-100 last:border-none"
                            onClick={() => handleProductClick(product._id)}
                          >
                            <div className="flex items-center space-x-3">
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded"
                              />
                              <div>
                                <div className="text-sm font-medium text-secondary">{product.name}</div>
                                <div className="text-primary font-semibold">${product.discounted_price.toFixed(2)}</div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/commandes")}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
              >
                <Package className="w-6 h-6" />
                <div className="text-left">
                  <div className="text-xs text-gray-500">Liste</div>
                  <div className="text-sm font-medium">Commandes</div>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleCart}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-[#FFF8DC] transition-colors duration-200"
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
                <div className="text-left">
                  <div className="text-xs text-gray-500">Panier</div>
                  <div className="text-sm font-medium">0.00 XAF</div>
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

        {/* Navigation Bar */}
        <motion.div
          className={`bg-gradient-brown ${isScrolled ? 'fixed top-[72px] left-0 right-0 shadow-lg' : ''} hidden lg:block border-b border-white/10`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="container mx-auto px-4">
            <div className="flex items-center h-12">
              {/* Categories Button */}
              <div className="relative group" ref={categoriesRef}>
                <motion.button
                  whileHover={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                  onClick={toggleCategoriesDropdown}
                  className="flex items-center space-x-2 px-4 py-3 text-white transition-colors rounded-t-lg group-hover:bg-white/10"
                >
                  <Menu className="w-5 h-5" />
                  <span className="font-medium">Toutes les catégories</span>
                  <motion.div
                    animate={{ rotate: showCategoriesDropdown ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </motion.div>
                </motion.button>

                {/* Categories Dropdown */}
                <AnimatePresence>
                  {showCategoriesDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="absolute left-0 top-full w-[800px] bg-white shadow-xl z-10 rounded-lg overflow-hidden border border-gray-200 grid grid-cols-4"
                    >
                      {/* Categories List */}
                      <div className="col-span-1 bg-gray-50 py-4">
                        {categories.map((category) => (
                          <motion.div
                            key={category._id}
                            whileHover={{ backgroundColor: "#FFF8DC" }}
                            className="group/item relative flex items-center justify-between px-4 py-3 cursor-pointer border-l-4 border-transparent hover:border-primary"
                            onMouseEnter={() => setActiveCategory(category._id)}
                          >
                            <div className="flex items-center space-x-3">
                              <span className="text-xl">{getCategoryIcon(category.name)}</span>
                              <span className="font-medium text-gray-700">{category.name}</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400 group-hover/item:text-primary" />
                          </motion.div>
                        ))}
                      </div>

                      {/* Subcategories and Featured Products */}
                      <div className="col-span-3 p-6">
                        <div className="grid grid-cols-3 gap-6">
                          {/* Popular Subcategories */}
                          <div className="col-span-2">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Sous-catégories populaires</h3>
                            <div className="grid grid-cols-2 gap-4">
                              {getSubcategories(activeCategory).map((subcat, index) => (
                                <motion.div
                                  key={index}
                                  whileHover={{ color: "#8B4513" }}
                                  onClick={() => navigateToSubcategory(activeCategory, subcat.id)}
                                  className="flex items-center space-x-2 text-gray-600 hover:text-primary transition-colors cursor-pointer"
                                >
                                  <span className="text-sm">{subcat.name}</span>
                                  <span className="text-xs text-gray-400">({subcat.count})</span>
                                </motion.div>
                              ))}
                            </div>
                          </div>

                          {/* Featured Products */}
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Produits populaires</h3>
                            <div className="space-y-4">
                              {getFeaturedProducts(activeCategory).map((product, index) => (
                                <Link
                                  key={index}
                                  to={`/product/${product.id}`}
                                  className="group flex items-center space-x-3"
                                >
                                  <div className="w-12 h-12 rounded-lg overflow-hidden">
                                    <img
                                      src={product.image}
                                      alt={product.name}
                                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                    />
                                  </div>
                                  <div>
                                    <div className="text-sm font-medium text-gray-800 group-hover:text-primary transition-colors">
                                      {product.name}
                                    </div>
                                    <div className="text-sm font-semibold text-primary">
                                      {product.price} XAF
                                    </div>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Main Navigation */}
              <nav className="flex-1">
                <ul className="flex items-center justify-center space-x-1">
                  {navigation.map((item) => (
                    <motion.li
                      key={item.name}
                      className="relative"
                    >
                      <NavLink
                        to={item.link}
                        className={({ isActive }) =>
                          `relative block px-4 py-3 text-white transition-all duration-200 rounded-lg ${isActive
                            ? 'bg-white/20 font-medium'
                            : 'hover:bg-white/10'
                          }`
                        }
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">{item.icon}</span>
                          <span>{item.name}</span>
                        </div>
                        <motion.div
                          className="absolute bottom-0 left-0 right-0 h-0.5 bg-white transform origin-left"
                          initial={{ scaleX: 0, opacity: 0 }}
                          animate={{
                            scaleX: window.location.pathname === item.link ? 1 : 0,
                            opacity: window.location.pathname === item.link ? 1 : 0
                          }}
                          transition={{ duration: 0.3 }}
                        />
                      </NavLink>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              {/* Promotions Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="ml-4"
              >
                <Link
                  to="/promotions"
                  className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all duration-200"
                >
                  <Percent className="w-5 h-5" />
                  <span className="font-medium">Promotions</span>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Mobile Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t md:hidden"
            >
              <div className="container mx-auto px-4 py-3">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    className="w-full pl-10 pr-4 py-2 border-2 border-secondary rounded-full focus:outline-none focus:border-primary"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Mobile Menu - Enhanced */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-10 lg:hidden"
          >
            <div className="absolute inset-0 bg-black/50" onClick={toggleMobileMenu} />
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
                  {/* User Actions */}
                  <div className="p-4 border-b">
                    <button
                      onClick={() => {
                        toggleMobileMenu();
                        toggleModal();
                      }}
                      className="w-full flex items-center space-x-3 p-3 rounded-lg hover:bg-[#FFF8DC] transition-colors"
                    >
                      <UserCircle className="w-6 h-6 text-secondary" />
                      <div className="text-left">
                        <div className="text-sm text-gray-500">Bonjour</div>
                        <div className="font-medium text-secondary">Se connecter</div>
                      </div>
                    </button>
                  </div>

                  {/* Navigation */}
                  <div className="py-2">
                    {navigation.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.link}
                        className={({ isActive }) =>
                          `flex items-center space-x-3 px-4 py-3 hover:bg-[#FFF8DC] transition-colors ${isActive ? 'text-secondary font-medium' : 'text-gray-600'
                          }`
                        }
                        onClick={toggleMobileMenu}
                      >
                        {item.name}
                      </NavLink>
                    ))}
                  </div>

                  {/* Categories */}
                  <div className="border-t py-2">
                    <div className="px-4 py-2 text-sm font-medium text-gray-500">Catégories</div>
                    {categories.map((category) => (
                      <motion.div
                        key={category._id}
                        className="flex items-center justify-between px-4 py-3 hover:bg-[#FFF8DC] text-gray-600 cursor-pointer"
                        whileHover={{ x: 4 }}
                      >
                        <span>{category.name}</span>
                        <ChevronRight className="w-4 h-4 text-secondary" />
                      </motion.div>
                    ))}
                  </div>

                  {/* Additional Links */}
                  <div className="border-t py-2">
                    <Link
                      to="/promotions"
                      className="flex items-center space-x-3 px-4 py-3 text-secondary hover:bg-[#FFF8DC] transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      <Percent className="w-5 h-5" />
                      <span>Promotions</span>
                    </Link>
                    <Link
                      to="/nouveautes"
                      className="flex items-center space-x-3 px-4 py-3 text-secondary hover:bg-[#FFF8DC] transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      <Gift className="w-5 h-5" />
                      <span>Nouveautés</span>
                    </Link>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="border-t p-4">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <Link to="/aide" className="text-gray-600 hover:text-secondary transition-colors">
                        <div className="flex items-center space-x-2">
                          <HelpCircle className="w-5 h-5" />
                          <span>Aide</span>
                        </div>
                      </Link>
                      <Link to="/vendre" className="text-gray-600 hover:text-secondary transition-colors">
                        <div className="flex items-center space-x-2">
                          <Package className="w-5 h-5" />
                          <span>Vendre</span>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Sidebar - Enhanced */}
      <AnimatePresence>
        {isCartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50"
            onClick={toggleCart}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30 }}
              className="absolute inset-y-0 right-0 w-full max-w-[90%] sm:max-w-md bg-white shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col h-full">
                <div className="flex justify-between items-center p-4 border-b">
                  <h2 className="text-lg font-semibold text-secondary">Votre panier</h2>
                  <button onClick={toggleCart}>
                    <X className="w-6 h-6" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <CartPage />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Modal */}
      <ModalAuth formType="login" isModalOpen={isModalOpen} toggleModal={toggleModal} />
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
