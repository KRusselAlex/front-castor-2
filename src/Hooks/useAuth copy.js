import { useDispatch, useSelector } from 'react-redux';
// import { authUser, authLogout, fetchUserData, retrieveAuthToken } from '../slices/authSlice';
import { authUser, authLogout, fetchUserData, retrieveAuthToken} from '../store/authSlice'
import { useEffect } from 'react';

const useAuth = () => {
  const dispatch = useDispatch();
  
  const { user, token, status, error } = useSelector((state) => state.auth);

  // Fonction pour se connecter
  const login = async (email, password) => {
    debugger
    try {
      await dispatch(authUser({ email, password })).unwrap(); // Unwrap permet de gérer l'erreur dans un catch local
    } catch (err) {
      console.error('Failed to log in:', err);
    }
  };

  // Fonction pour se déconnecter
  const logout = async () => {
    try {
      await dispatch(authLogout());
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  // Récupérer les données de l'utilisateur après la connexion
  useEffect(() => {
    if (token) {
      dispatch(fetchUserData());
    }
  }, [token, dispatch]);

  // Fonction pour récupérer le token d'authentification
  const getToken = async () => {
    try {
      await dispatch(retrieveAuthToken());
    } catch (err) {
      console.error('Failed to retrieve auth token:', err);
    }
  };

  return { user, token, status, error, login, logout, getToken };
};

export default useAuth;
