import './Footer.css';
import React, { useState, useEffect } from 'react';
import {
  FaChevronUp,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaPiggyBank,
  FaTruck,
  FaHeadset,
  FaUndoAlt,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { fetchCategoriesAsync } from "../../store/categorySlice";
import logo from "../../castor_logo.jpg";

const Footer = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { items: categories, status: categoriesStatus } = useSelector((state) => state.categories);

  useEffect(() => {
    dispatch(fetchCategoriesAsync());
  }, [dispatch]);

  const handleClick = () => {
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-grow">
        {/* Le reste de ton contenu de page ici */}
      </div>

      <footer className="bg-white text-gray-700 shadow-gray-100 shadow-inner">
        <div className="border-b border-gray-100 px-12 md:px-24 py-8">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 md:w-1/2">
              <div className="flex items-center">
                <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center">
                  <FaPiggyBank className="text-accent text-xl" />
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-lg text-accent">Sécurité Garantie</h3>
                  <p className="text-sm">Vos informations sont chiffrés et sécurisées</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center">
                  <FaTruck className="text-accent text-xl" />
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-lg text-accent">Livraison Gratuite</h3>
                  <p className="text-sm">Chaque vendredi</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center">
                  <FaHeadset className="text-accent text-xl" />
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-lg text-accent">24X7 SUPPORT</h3>
                  <p className="text-sm">Service client disponible</p>
                </div>
              </div>
              <div className="flex items-center">
                <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center">
                  <FaUndoAlt className="text-accent text-xl" />
                </div>
                <div className="ml-4">
                  <h3 className="font-bold text-lg text-accent">Remboursement</h3>
                  <p className="text-sm">En cas d'erreur ou de problème</p>
                </div>
              </div>
            </div>
            <div className="border-t md:border-t-0 md:border-l border-gray-100"></div>
            <div className="text-center md:text-left md:w-1/2 space-y-6">
              <div className="flex justify-center space-x-2">
                <img src={logo} alt="Logo" className="w-16 h-16 sm:w-20 sm:h-20" onClick={handleClick} />
                <p className="text-sm mt-2">
                  LE CASTOR est un site web de e-commerce qui vous offre des articles de qualités fiables à des prix imbatables.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <h4 className="font-bold mb-2 text-accent">Votre compte</h4>
                  <ul className="space-y-1">
                    <li>
                      <a href="/profile" className="hover:underline hover:text-accent">
                        Profile
                      </a>
                    </li>
                    <li>
                      <a href="/orders" className="hover:underline hover:text-accent">
                        Commandes
                      </a>
                    </li>
                    <li>
                      <a href="/wishlist" className="hover:underline hover:text-accent">
                        Liste de souhaits
                      </a>
                    </li>
                    <li>
                      <a href="/logout" className="hover:underline hover:text-accent">
                        Déconnexion
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-2 text-accent">Catégorie</h4>
                  <ul className="space-y-1">
                    {categories.map((category, index) => (
                      <li key={index}>
                        <a href={`/category/${category._id}`} className="hover:underline hover:text-accent">
                          {category.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-2 text-accent">Contacts</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center">
                      <FaMapMarkerAlt className="mr-2 text-gray-500" />
                      <span>Yaoundé/Cameroun</span>
                    </li>
                    <li className="flex items-center">
                      <FaPhoneAlt className="mr-2 text-gray-500" />
                      <span>+237 ... ... ... ...</span>
                    </li>
                    <li className="flex items-center">
                      <FaEnvelope className="mr-2 text-gray-500" />
                      <span>lecastor@gmail.com</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-accent text-white px-12 md:px-24 py-2 flex justify-between items-center">
          <p className="text-sm">© 2024 le castor. Tous les droits reservés.</p>
          <div className="flex space-x-4">
            <FaFacebook />
            <FaTwitter />
            <FaInstagram />
          </div>
        </div>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-4 right-4 bg-gray-100 text-accent p-3 rounded-full shadow-lg"
          aria-label="Go to top"
        >
          <FaChevronUp />
        </button>
      </footer>
    </div>
  );
};

export default Footer;