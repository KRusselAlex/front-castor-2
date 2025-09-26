import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, Trash2, XCircle, CheckCircle } from 'lucide-react';

const ExitConfirmationModal = ({ isOpen, onConfirm, onCancel, title, message }) => {
  // Détection du type d'action pour la couleur
  let color = '#8B4513';
  let Icon = AlertCircle;
  if (title?.toLowerCase().includes('supprim')) {
    color = '#dc2626'; // rouge
    Icon = Trash2;
  } else if (title?.toLowerCase().includes('désactiv')) {
    color = '#ea580c'; // orange
    Icon = XCircle;
  } else if (title?.toLowerCase().includes('activ')) {
    color = '#16a34a'; // vert
    Icon = CheckCircle;
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 relative overflow-hidden text-center"
          >
            {/* Header coloré et icône centrale */}
            <div className="flex flex-col items-center mb-4">
              <div className="p-4 rounded-full mb-2" style={{ background: color + '22' }}>
                <Icon size={40} style={{ color }} />
              </div>
              <h2 className="text-2xl font-bold" style={{ color }}>{title || 'Confirmation'}</h2>
            </div>

            {/* Message */}
            <div className="mb-8">
              <p className="text-gray-700 text-lg">
                {message || 'Êtes-vous sûr de vouloir continuer ?'}
              </p>
            </div>

            {/* Boutons */}
            <div className="flex justify-center gap-4">
              <button
                onClick={onCancel}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg bg-white hover:bg-gray-50 transition-colors font-medium shadow-sm"
              >
                Annuler
              </button>
              <button
                onClick={onConfirm}
                className="px-6 py-2 text-white rounded-lg font-semibold transition-colors shadow-lg"
                style={{ background: color }}
              >
                Confirmer
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ExitConfirmationModal; 