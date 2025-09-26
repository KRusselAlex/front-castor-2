import React, { useEffect, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuth from "./Hooks/useAuth";

const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, role } = useAuth();
  const location = useLocation();
  const hasTriggeredModal = useRef(false);
  const isLoggingOut = useRef(false);

  useEffect(() => {
    // Vérifier si on vient de se déconnecter
    const wasLoggedIn = localStorage.getItem('wasLoggedIn') === 'true';
    
    if (!user && wasLoggedIn) {
      // L'utilisateur vient de se déconnecter
      isLoggingOut.current = true;
      localStorage.removeItem('wasLoggedIn');
      
      // Attendre un peu avant de permettre l'ouverture de la modale
      setTimeout(() => {
        isLoggingOut.current = false;
      }, 1000);
    }
  }, [user]);

  useEffect(() => {
    // Marquer que l'utilisateur était connecté
    if (user) {
      localStorage.setItem('wasLoggedIn', 'true');
      hasTriggeredModal.current = false;
    }
  }, [user]);

  useEffect(() => {
    // Ne pas ouvrir la modale si on vient de se déconnecter
    if (!user && location.pathname !== '/' && !hasTriggeredModal.current && !isLoggingOut.current) {
      // Marquer qu'on a déjà tenté d'ouvrir la modale pour cette session
      hasTriggeredModal.current = true;
      
      // Sauvegarder la route demandée pour redirection après connexion
      localStorage.setItem('redirectAfterLogin', location.pathname);
      
      // Ouvrir automatiquement la modale de connexion
      const event = new CustomEvent('openAuthModal', { 
        detail: { 
          context: 'protected-route',
          message: `Connectez-vous pour accéder à ${location.pathname === '/cart' ? 'votre panier' : location.pathname === '/commandes' ? 'vos commandes' : 'cette page'}`
        }
      });
      window.dispatchEvent(event);
    }
  }, [user, location.pathname]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
