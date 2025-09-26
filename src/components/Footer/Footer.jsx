import './Footer.css';
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  FaFacebookF,
  FaTwitter,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaYoutube,
  FaCreditCard,
  FaTruck,
  FaHeadset,
  FaUndoAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaChevronRight,
  FaApple,
  FaGooglePlay,
  FaShieldAlt,
  FaLock
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategoriesAsync } from "../../store/categorySlice";
import logo from "../../castor_logo.jpg";
import NewsletterForm from '../NewsletterForm';
import { useAppSettings } from '../../Hooks/useAppSettings';

const Footer = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items: categories } = useSelector((state) => state.categories);
  const { appSettings, loading } = useAppSettings();

  React.useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  const handleClick = () => {
    navigate("/");
  };

  // Données par défaut si les paramètres ne sont pas encore chargés
  const defaultSettings = {
    company: {
      name: "LE CASTOR",
      description: "LE CASTOR est votre destination shopping en ligne de confiance, offrant une sélection premium de produits à des prix compétitifs."
    },
    contact: {
      address: "Yaoundé, Cameroun",
      postalCode: "BP: XXXXX",
      phone: "+237 XXX XXX XXX",
      email: "contact@lecastor.com"
    },
    social: {
      facebook: "#",
      instagram: "#",
      twitter: "#",
      tiktok: "#",
      linkedin: "#",
      youtube: "#"
    }
  };

  // Utiliser les paramètres chargés ou les valeurs par défaut
  const settings = appSettings || defaultSettings;

  return (
    <footer className="bg-white">
      {/* Newsletter Section */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto text-center">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl font-bold text-gray-800 mb-4"
            >
              Rejoignez notre newsletter
            </motion.h2>
            <p className="text-gray-600 mb-8">
              Inscrivez-vous pour recevoir nos meilleures offres et <span className="text-primary font-semibold">15% de réduction</span> sur votre première commande
            </p>
            <NewsletterForm />
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Column 1: About */}
          <div className="space-y-6">
            <img src={logo} alt="Le Castor" className="h-16 w-auto" onClick={handleClick} />
            <p className="text-gray-600">
              {settings.company.description}
            </p>
            <div className="flex items-center gap-4">
              {settings.social.facebook && settings.social.facebook !== "#" && (
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary hover:text-white transition-colors"
                >
                  <FaFacebookF />
                </motion.a>
              )}
              {settings.social.instagram && settings.social.instagram !== "#" && (
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary hover:text-white transition-colors"
                >
                  <FaInstagram />
                </motion.a>
              )}
              {settings.social.twitter && settings.social.twitter !== "#" && (
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  href={settings.social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary hover:text-white transition-colors"
                >
                  <FaTwitter />
                </motion.a>
              )}
              {settings.social.tiktok && settings.social.tiktok !== "#" && (
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  href={settings.social.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary hover:text-white transition-colors"
                >
                  <FaTiktok />
                </motion.a>
              )}
              {settings.social.linkedin && settings.social.linkedin !== "#" && (
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  href={settings.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary hover:text-white transition-colors"
                >
                  <FaLinkedinIn />
                </motion.a>
              )}
              {settings.social.youtube && settings.social.youtube !== "#" && (
                <motion.a
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  href={settings.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 hover:bg-primary hover:text-white transition-colors"
                >
                  <FaYoutube />
                </motion.a>
              )}
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-6">Catégories Populaires</h3>
            <ul className="space-y-4">
              {categories.slice(0, 6).map((category) => (
                <li key={category._id}>
                  <Link 
                    to={`/category/${category._id}`}
                    className="text-gray-600 hover:text-primary transition-colors flex items-center group"
                  >
                    <FaChevronRight className="mr-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-6">Service Client</h3>
            <ul className="space-y-4">
              <li>
                <Link to="/aide" className="text-gray-600 hover:text-primary transition-colors flex items-center group">
                  <FaChevronRight className="mr-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  Centre d'aide
                </Link>
              </li>
              <li>
                <Link to="/suivi-commande" className="text-gray-600 hover:text-primary transition-colors flex items-center group">
                  <FaChevronRight className="mr-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  Suivi de commande
                </Link>
              </li>
              <li>
                <Link to="/livraison-retours" className="text-gray-600 hover:text-primary transition-colors flex items-center group">
                  <FaChevronRight className="mr-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  Livraison & Retours
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-600 hover:text-primary transition-colors flex items-center group">
                  <FaChevronRight className="mr-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-primary transition-colors flex items-center group">
                  <FaChevronRight className="mr-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity" />
                  Contacter le support
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-6">Contactez-nous</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <FaMapMarkerAlt className="text-primary mt-1 mr-3" />
                <span className="text-gray-600">
                  {settings.contact.address}<br />
                  {settings.contact.postalCode}
                </span>
              </li>
              <li className="flex items-center">
                <FaPhoneAlt className="text-primary mr-3" />
                <span className="text-gray-600">{settings.contact.phone}</span>
              </li>
              <li className="flex items-center">
                <FaEnvelope className="text-primary mr-3" />
                <span className="text-gray-600">{settings.contact.email}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-16 pt-8 border-t border-gray-100">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FaTruck className="text-primary text-xl" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Livraison Gratuite</h4>
                <p className="text-sm text-gray-600">Pour toute commande de plus de 25k</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FaHeadset className="text-primary text-xl" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Support 24/7</h4>
                <p className="text-sm text-gray-600">Assistance dédiée</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FaUndoAlt className="text-primary text-xl" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Retours Faciles</h4>
                <p className="text-sm text-gray-600">Sous 30 jours</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <FaShieldAlt className="text-primary text-xl" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">Paiement Sécurisé</h4>
                <p className="text-sm text-gray-600">100% sécurisé</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-100">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-gray-600 text-sm">
              © 2024 {settings.company.name}. Tous droits réservés.
            </div>
            <div className="flex items-center gap-6">
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-6" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-6" />
              <img src="https://upload.wikimedia.org/wikipedia/fr/8/83/Orange_Money.svg" alt="Orange Money" className="h-6" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/9/93/New-mtn-logo.jpg" alt="MTN Mobile Money" className="h-6" />
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <FaLock className="text-xs" />
              <span className="text-sm">Paiement 100% sécurisé</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.1 }}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-8 right-8 bg-primary text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center hover:bg-secondary transition-colors"
        aria-label="Retour en haut"
        >
        <FaChevronRight className="transform rotate-[-90deg]" />
      </motion.button>
      </footer>
  );
};

export default Footer;