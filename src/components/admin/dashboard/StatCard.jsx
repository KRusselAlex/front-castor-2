import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const StatCard = ({ 
  title, 
  value, 
  change, 
  trend, 
  icon: Icon, 
  color, 
  isLoading = false,
  onClick 
}) => {
  const formatValue = (val) => {
    if (typeof val === 'number') {
      // Si c'est un montant en centimes, le convertir en XAF
      if (val > 1000) {
        return new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: 'XAF'
        }).format(val / 100);
      }
      // Si c'est un petit nombre, l'afficher tel quel
      return val.toLocaleString('fr-FR');
    }
    return val;
  };

  const formatChange = (changeValue) => {
    if (typeof changeValue === 'number') {
      return `${changeValue > 0 ? '+' : ''}${changeValue.toFixed(1)}%`;
    }
    return changeValue;
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
      >
        <div className="animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
            <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
          </div>
          <div className="flex items-center mt-4">
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2, transition: { duration: 0.2 } }}
      className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 cursor-pointer transition-all duration-200 hover:shadow-md ${
        onClick ? 'hover:border-gray-200' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <h3 className="text-2xl font-bold mt-1 text-gray-800">
            {formatValue(value)}
          </h3>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      {change && (
        <div className="flex items-center mt-4">
          {trend === "up" ? (
            <TrendingUp className="w-4 h-4 text-green-500" />
          ) : (
            <TrendingDown className="w-4 h-4 text-red-500" />
          )}
          <span className={`text-sm ml-1 font-medium ${
            trend === "up" ? "text-green-600" : "text-red-600"
          }`}>
            {formatChange(change)}
          </span>
          <span className="text-xs text-gray-400 ml-1">
            vs période précédente
          </span>
        </div>
      )}
    </motion.div>
  );
};

export default StatCard;
