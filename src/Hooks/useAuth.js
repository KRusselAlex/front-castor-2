import { useDispatch, useSelector } from 'react-redux';
import { useCallback } from 'react';
import { loginUser, logoutAsync } from '../store/authSlice';

const useAuth = () => {
  const dispatch = useDispatch();

  // Récupérer les données de l'état auth
  const { user, token, status, error } = useSelector((state) => state.auth);

  // Fonction pour se connecter
  const login = useCallback(
    async (email, password) => {
      try {
        await dispatch(loginUser({ email, password })).unwrap(); // Unwrap pour capturer les erreurs localement
      } catch (err) {
        console.error('Failed to log in:', err);
      }
    },
    [dispatch]
  );

  // Fonction pour se déconnecter
  const handleLogout = useCallback(({ navigate } = {}) => {
    dispatch(logoutAsync({ navigate }));
  }, [dispatch]);

  // Rôle de l'utilisateur (si défini)
  const role = user?.role || null;

  return {
    user,
    token,
    role,
    status,
    error,
    login,
    logout: handleLogout,
  };
};

export default useAuth;
