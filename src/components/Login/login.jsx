import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
// import { loginUser } from '../store/authSlice';
import { loginUser } from '../../store/authSlice';
import { useNavigate } from 'react-router-dom';

const LoginModal = ({ isModalOpen, toggleModal }) => {

  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Passez navigate en paramètre à l'action Redux
      const resultAction = await dispatch(loginUser({ email, password, navigate }));

      if (loginUser.fulfilled.match(resultAction)) {
        // La redirection est gérée dans le thunk après succès
      } else {
        console.error('Erreur:', resultAction.payload);
      }
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
    }
  };

  return (
    isModalOpen && (
      <div className="fixed inset-0 flex items-center justify-center bg-gray-900 bg-opacity-50 z-50">
        <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md mx-auto">
          <h3 className="text-xl font-semibold mb-4">Connexion</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                className="w-full border border-gray-300 rounded-md p-2"
                placeholder="Entrez votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                className="w-full border border-gray-300 rounded-md p-2"
                placeholder="Entrez votre mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {status === 'loading' && <p>Connexion en cours...</p>}
            {status === 'failed' && <p className="text-red-500">{error}</p>}

            <div className="flex justify-between items-center">
              <button
                type="submit"
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors"
              >
                Se connecter
              </button>
              <button
                type="button"
                className="text-gray-500 hover:text-gray-700"
                onClick={toggleModal}
              >
                Fermer
              </button>
            </div>
          </form>
        </div>
      </div>
    )
  );
};

export default LoginModal;
