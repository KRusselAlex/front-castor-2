import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch, faShoppingCart, faUser, faBars, faHeart, faChevronDown, faPercent, faTruck, faHeadset, faArrowRight, faStar, faFire, faClock, faGift, faTag } from '@fortawesome/free-solid-svg-icons';
import ProductList from '../ProductPage/ProductList';
import Slide from './components/slide/Slide';
import FlashSales from './components/FlashSales/FlashSales';
import CategorySection from './components/CategorySection';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const scaleUp = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 }
  };

  // Animation pour le compteur des ventes flash
  const [timeLeft, setTimeLeft] = useState({
    hours: 12,
    minutes: 45,
    seconds: 59
  });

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FDF5E6]/40 to-white/80">
    
      <div className="relative">
        <motion.div 
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 text-center py-1 text-sm text-white font-medium relative overflow-hidden"
        >
          <motion.div 
            animate={{ 
              x: ["0%", "100%"],
              opacity: [0, 1, 0]
            }}
            transition={{ 
              duration: 2,
              repeat: Infinity,
              ease: "linear"
            }}
            className="absolute inset-0 bg-white/20 skew-x-12"
          />
          <span className="text-lg inline-flex items-center gap-2">
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >🔥</motion.span>
            MEGA SOLDES : Jusqu'à -80% + 15% EXTRA avec le code
            <motion.span
              animate={{ 
                backgroundColor: ["#ff4444", "#ff8844", "#ff4444"],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="bg-white/20 px-3 py-1 rounded-full font-bold"
            >
              SOLEIL15
            </motion.span>
          </span>
        </motion.div>
        
        <div>
          <div className="">
            <Slide />
          </div>

          <div className="container mx-auto px-4 py-4 space-y-8 sm:space-y-12">
          
            <CategorySection />

            <FlashSales />

            <motion.section
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="mb-16"
            >
              <div className=" p-8  ">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl sm:text-3xl font-bold text-primary flex items-center gap-3">
                    Nos Marques Partenaires
                    <motion.span
                      animate={{ rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="text-[#FFF8DC]"
                    >
                      🤝
                    </motion.span>
                  </h2>
                  <motion.p 
                    className="text-primary/60 text-sm hidden sm:block"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                  >
                    Des marques de confiance pour vous servir
                  </motion.p>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {[
                    { name: "Samsung", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/2560px-Samsung_Logo.svg.png" },
                    { name: "Apple", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png" },
                    { name: "Sony", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Sony_logo.svg/2560px-Sony_logo.svg.png" },
                    { name: "LG", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/LG_logo_%282015%29.svg/2560px-LG_logo_%282015%29.svg.png" },
                    { name: "HP", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/HP_logo_2012.svg/2048px-HP_logo_2012.svg.png" },
                    { name: "Philips", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Philips_logo_new.svg/2560px-Philips_logo_new.svg.png" }
                  ].map((brand, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ 
                        y: -5, 
                        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)",
                        borderColor: "text-primary"
                      }}
                      className="bg-white rounded-lg p-6 border border-[#FFF8DC] flex items-center justify-center h-24 group relative overflow-hidden transition-all duration-300"
                    >
                      <div className="absolute inset-0 bg-[#FFF8DC]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      <img 
                        src={brand.logo} 
                        alt={brand.name} 
                        className="max-h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-110 filter group-hover:brightness-110" 
                      />
                      <motion.div
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                        className="absolute bottom-0 left-0 right-0 h-1 bg-primary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.section>
            
         

            {/* Section Produits avec filtres animés */}
            <motion.section
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
            >
              <motion.div
                variants={scaleUp}
                className="bg-white rounded-md shadow-md p-4 sm:p-8"
              >
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 flex items-center gap-3 mb-6">
                  Produits Populaires
                  <motion.div
                    animate={{
                      rotate: [0, 360],
                      scale: [1, 1.2, 1]
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    <FontAwesomeIcon icon={faGift} className="text-pink-500" />
                  </motion.div>
                </h2>
              
                <ProductList />
              </motion.div>
            </motion.section>

            {/* Section Finale du Site */}
            <motion.section
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="space-y-8 sm:space-y-12"
            >
              {/* Section 1: Services et Avantages */}
              {/* <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8 flex items-center gap-3">
                  Pourquoi nous choisir
                  <motion.span
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    ⭐
                  </motion.span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  {[
                    { icon: faTruck, title: "Livraison Express", desc: "Livraison gratuite dès 25.000 XAF" },
                    { icon: faHeadset, title: "Support 24/7", desc: "Une équipe à votre écoute" },
                    { icon: faTag, title: "Prix Imbattables", desc: "Garantie meilleur prix" },
                    { icon: faStar, title: "Produits Certifiés", desc: "Qualité garantie" }
                  ].map((service, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ y: -10 }}
                      className="bg-gradient-to-br from-primary/5 to-secondary/5 p-6 rounded-2xl text-center"
                    >
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: [0, -10, 10, 0] }}
                        className="w-16 h-16 bg-gradient-brown rounded-xl flex items-center justify-center mx-auto mb-4"
                      >
                        <FontAwesomeIcon icon={service.icon} className="text-2xl text-white" />
                      </motion.div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{service.title}</h3>
                      <p className="text-gray-600">{service.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </div> */}

           
            </motion.section>

           <motion.section
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              className="mb-16"
            >
              <div className="bg-white rounded-md shadow-xl p-8">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-8 flex items-center gap-3">
                  Notre Impact
                  <motion.span
                    animate={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    🌟
                  </motion.span>
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {[
                    { number: '2M+', label: 'Clients Satisfaits', icon: '😊' },
                    { number: '500+', label: 'Vendeurs Actifs', icon: '🏪' },
                    { number: '50k+', label: 'Produits Disponibles', icon: '📦' },
                    { number: '24/7', label: 'Support Client', icon: '🎯' }
                  ].map((stat, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="text-center p-6 bg-[#FFF8DC]/20 rounded-xl"
                    >
                      <div className="text-4xl mb-2">{stat.icon}</div>
                      <div className="text-2xl font-bold text-[#8B4513] mb-1">{stat.number}</div>
                      <div className="text-gray-600">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.section>

            {/* Section 4: Moyens de Paiement */}
            {/* <div className="rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 p-6 sm:p-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 sm:mb-8 flex items-center gap-3">
                Paiement Sécurisé
                <motion.span
                  animate={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🔒
                </motion.span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  {
                    name: 'Visa',
                    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png',
                    bg: 'bg-[#1434CB]'
                  },
                  {
                    name: 'Mastercard',
                    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png',
                    bg: 'bg-[#EB001B]'
                  },
                  {
                    name: 'PayPal',
                    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/2560px-PayPal.svg.png',
                    bg: 'bg-[#003087]'
                  },
                  {
                    name: 'Orange Money',
                    image: 'https://upload.wikimedia.org/wikipedia/fr/thumb/8/83/Orange_Money.svg/1200px-Orange_Money.svg.png',
                    bg: 'bg-[#FF7900]'
                  },
                  {
                    name: 'MTN Mobile Money',
                    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/New-mtn-logo.jpg/800px-New-mtn-logo.jpg',
                    bg: 'bg-[#FFC403]'
                  },
                  {
                    name: 'Wave',
                    image: 'https://wave.com/static/wave-logo.png',
                    bg: 'bg-[#1DC1CC]'
                  }
                ].map((method) => (
                  <motion.div
                    key={method.name}
                    whileHover={{ scale: 1.05 }}
                    className="bg-white rounded-xl shadow-sm p-4 flex flex-col items-center justify-center group relative overflow-hidden"
                  >
                    <div className={`absolute inset-0 ${method.bg} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                    <div className="relative w-full aspect-[3/2] mb-2">
                      <img
                        src={method.image}
                        alt={method.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="font-medium text-gray-800 text-sm text-center">
                      {method.name}
                    </div>
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-secondary transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                    />
                  </motion.div>
                ))}
              </div>
              <div className="mt-6 sm:mt-8 text-center">
                <p className="text-gray-600">
                  Vos paiements sont sécurisés par un cryptage SSL 256-bits
                </p>
                <div className="flex items-center justify-center gap-2 mt-2 text-primary">
                  <FontAwesomeIcon icon={faTag} className="text-lg" />
                  <span className="font-medium">Protection garantie contre la fraude</span>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
