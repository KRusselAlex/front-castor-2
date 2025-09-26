import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock } from 'lucide-react';

const TimeoutModal = ({ timeLeft, onStayConnected }) => {
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-yellow-100 p-3 rounded-full">
              <AlertTriangle className="text-yellow-500" size={24} />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Session expirant</h2>
          </div>

          <div className="mb-6">
            <p className="text-gray-600 mb-2">
              Votre session va expirer dans :
            </p>
            <div className="flex items-center justify-center gap-2 text-2xl font-bold text-yellow-600">
              <Clock size={24} />
              <span>{formatTime(timeLeft)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onStayConnected}
              className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              Rester connecté
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TimeoutModal; 