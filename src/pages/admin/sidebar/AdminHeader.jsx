import React, { useState } from 'react';
import { Menu, Bell, User, LogOut, Settings, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutAsync } from '../../../store/authSlice';
import useAuth from '../../../Hooks/useAuth';
import { Link } from 'react-router-dom';
import ExitConfirmationModal from '../../../components/ExitConfirmationModal';

export const AdminHeader = ({ sidebarCollapsed, onToggleSidebar }) => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const toggleUserMenu = () => setShowUserMenu(!showUserMenu);

  const handleLinkClick = () => {
    setShowUserMenu(false);
  };

  // Ouvre la modale de confirmation
  const handleLogout = () => {
    setShowUserMenu(false);
    setShowExitModal(true);
  };

  // Confirme la déconnexion
  const handleConfirmLogout = async () => {
    await dispatch(logoutAsync({ navigate }));
    setShowExitModal(false);
    // Optionnel : redirection ou reset du state
  };

  // Annule la déconnexion
  const handleCancelLogout = () => {
    setShowExitModal(false);
  };

  return (
    <>
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-10 bg-white shadow-sm border-b border-gray-200"
      >
        <div className="px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onToggleSidebar}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </motion.button>
          </div>

          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
            >
              <Bell className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </motion.button>

            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleUserMenu}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] flex items-center justify-center text-white font-medium">
                  {user?.first_name ? user.first_name[0].toUpperCase() : 'A'}
                </div>
                <span className="hidden sm:block text-sm font-medium text-gray-700">
                  {user?.first_name || 'Admin'}
                </span>
              </motion.button>

              <AnimatePresence>
                {showUserMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1"
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{user?.email}</p>
                      <p className="text-xs text-gray-500">Administrateur</p>
                    </div>
                    
                    <Link 
                      to="/" 
                      onClick={handleLinkClick} 
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Store className="w-4 h-4" />
                      <span>Changer d'interface</span>
                    </Link>

                    <Link 
                      to="/admin/settings" 
                      onClick={handleLinkClick} 
                      className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Paramètres</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Se déconnecter</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.header>
      <ExitConfirmationModal
        isOpen={showExitModal}
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
      />
    </>
  );
};
