import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutAsync } from '../store/authSlice';

// Durée en minutes depuis les variables d'environnement
const TIMEOUT_MINUTES = parseInt(
    process.env.REACT_APP_TIMEOUT_DURATION || '30', 10);
const WARNING_MINUTES = parseInt(
    process.env.REACT_APP_WARNING_DURATION || '25', 10);

// Conversion en millisecondes
const TIMEOUT_DURATION = TIMEOUT_MINUTES * 60 * 1000;
const WARNING_DURATION = WARNING_MINUTES * 60 * 1000;

const useInactivityTimeout = () => {
  const dispatch = useDispatch();
  const timeoutRef = useRef(null);
  const warningRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [showWarning, setShowWarning] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const isAuthenticated = useSelector((state) => state.auth.user !== null);

  const redirectToHome = () => {
    if (window.location.pathname !== '/') {
      window.location.href = '/';
    }
  };

  const resetTimeout = () => {
    if (!isAuthenticated) return;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (warningRef.current) {
      clearTimeout(warningRef.current);
    }
    setShowWarning(false);
    setTimeLeft(null);

    warningRef.current = setTimeout(() => {
      if (!isAuthenticated) return;
      setShowWarning(true);
      setTimeLeft(WARNING_MINUTES * 60);
    }, TIMEOUT_DURATION - WARNING_DURATION);

    timeoutRef.current = setTimeout(() => {
      if (!isAuthenticated) return;
      dispatch(logoutAsync({ navigate: null }));
      // Pas besoin de redirectToHome() car logoutAsync gère déjà la redirection
    }, TIMEOUT_DURATION);
  };

  const handleStayConnected = () => {
    setShowWarning(false);
    setTimeLeft(null);
    resetTimeout();
  };

  const handleExit = () => {
    dispatch(logoutAsync({ navigate: null }));
    setShowExitModal(false);
    // Pas besoin de redirectToHome() car logoutAsync gère déjà la redirection
  };

  const handleCancelExit = () => {
    setShowExitModal(false);
  };

  // Gestion de la fermeture du navigateur
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      // Ne rien faire lors du rechargement
      // Le localStorage persistera naturellement
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    let interval;
    if (showWarning && isAuthenticated) {
      interval = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showWarning, isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningRef.current) {
        clearTimeout(warningRef.current);
      }
      setShowWarning(false);
      setTimeLeft(null);
      return;
    }

    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click'
    ];

    events.forEach(event => {
      window.addEventListener(event, resetTimeout);
    });

    resetTimeout();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      if (warningRef.current) {
        clearTimeout(warningRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, resetTimeout);
      });
    };
  }, [dispatch, isAuthenticated]);

  return { 
    showWarning, 
    timeLeft, 
    handleStayConnected,
    showExitModal,
    handleExit,
    handleCancelExit
  };
};

export default useInactivityTimeout; 