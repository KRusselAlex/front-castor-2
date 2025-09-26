import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Truck, Gift, Shield, Clock } from "lucide-react";
import "./Slide.css";
import { useNavigate } from "react-router-dom";
import AOS from "aos";
import "aos/dist/aos.css";
import { motion } from "framer-motion";

function Slide() {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate("/Inscription");
  };

  useEffect(() => {
    AOS.init({ duration: 1000 });
  }, []);

  const data = [
    {
      id: 1,
      url: "/image/accc.jpg",
      alt: "Slide 1",
      Title: "Ventes Flash Exceptionnelles",
      text: "Jusqu'à -70% sur une sélection de produits premium",
    },
    {
      id: 2,
      url: "/image/dea.png",
      alt: "Slide 2",
      Title: "Collection Électronique",
      text: "Les dernières innovations technologiques à prix imbattables",
    },
    {
      id: 3,
      url: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?q=80&w=2070&auto=format&fit=crop",
      alt: "Slide 3",
      Title: "Mode & Accessoires",
      text: "Découvrez notre nouvelle collection tendance",
    },
    {
      id: 4,
      url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?q=80&w=2070&auto=format&fit=crop",
      alt: "Slide 4",
      Title: "Maison & Décoration",
      text: "Transformez votre intérieur avec nos meubles design",
    },
    {
      id: 5,
      url: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=2070&auto=format&fit=crop",
      alt: "Slide 5",
      Title: "Sport & Loisirs",
      text: "Équipements professionnels à prix accessibles",
    },
  ];

  const advantages = [
    {
      icon: <Truck className="w-8 h-8 text-primary" />,
      title: "Livraison Express",
      description: "Livraison gratuite dès 25.000 XAF"
    },
    {
      icon: <Gift className="w-8 h-8 text-primary" />,
      title: "Offres Exclusives",
      description: "Réductions spéciales pour les membres"
    },
    {
      icon: <Shield className="w-8 h-8 text-primary" />,
      title: "Paiement Sécurisé",
      description: "Transactions 100% sécurisées"
    },
    {
      icon: <Clock className="w-8 h-8 text-primary" />,
      title: "Service Client 24/7",
      description: "Une équipe à votre écoute en permanence"
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showArrows, setShowArrows] = useState(false);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === data.length - 1 ? 0 : prevIndex + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? data.length - 1 : prevIndex - 1));
  };

  const goToSlide = (slideIndex) => {
    setCurrentIndex(slideIndex);
  };

  useEffect(() => {
    const slideAuto = setInterval(() => {
      nextSlide();
    }, 5000);
    return () => clearInterval(slideAuto);
  }, [currentIndex]);

  return (
    <div className="w-full">
      <div
        className="relative h-[600px] w-full transition overflow-hidden"
        data-aos="fade-down"
        onMouseEnter={() => setShowArrows(true)}
        onMouseLeave={() => setShowArrows(false)}
      >
        {/* Image Layer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          <img
            src={data[currentIndex].url}
            alt={data[currentIndex].alt}
            className="w-full h-full object-cover transform scale-105 transition-transform duration-[2000ms]"
          />
        </motion.div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent">
          {/* Content */}
          <div className="absolute top-1/2 left-20 transform -translate-y-1/2 gap-5 max-w-xl">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4"
              data-aos="fade-right"
            >
              {data[currentIndex].Title}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg md:text-xl text-white/90 mb-8"
              data-aos="fade-right"
            >
              {data[currentIndex].text}
            </motion.p>
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleClick}
              className="bg-white hover:bg-[#8B4513] text-[#8B4513] hover:text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Achetez maintenant
            </motion.button>
          </div>

          {/* Navigation Dots */}
          <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 flex space-x-3 z-20">
            {data.map((_, slideIndex) => (
              <motion.button
                key={slideIndex}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + slideIndex * 0.1 }}
                onClick={() => goToSlide(slideIndex)}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  slideIndex === currentIndex
                    ? "bg-white scale-125"
                    : "bg-white/50 hover:bg-white/75"
                }`}
                aria-label={`Go to slide ${slideIndex + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          className={`absolute top-1/2 left-4 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 backdrop-blur-sm transition-all duration-300 ${
            showArrows ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-6"
          }`}
          onClick={prevSlide}
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>

        <button
          className={`absolute top-1/2 right-4 transform -translate-y-1/2 bg-white/10 hover:bg-white/20 text-white rounded-full p-3 backdrop-blur-sm transition-all duration-300 ${
            showArrows ? "opacity-100 translate-x-0" : "opacity-0 translate-x-6"
          }`}
          onClick={nextSlide}
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Advantages Cards */}
      <div className="container mx-auto px-4 -mt-16 relative z-10 bg-white p-4 rounded-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {advantages.map((advantage, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 * index }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center"
            >
              <div className="bg-[#FFF8DC] p-4 rounded-full mb-4">
                {advantage.icon}
              </div>
              <h3 className="text-xl font-semibold bg-gradient-brown bg-clip-text text-transparent  border-primary mb-2">
                {advantage.title}
              </h3>
              <p className="text-gray-600">
                {advantage.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Slide;
