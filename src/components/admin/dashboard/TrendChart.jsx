import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

const TrendChart = ({ 
  title, 
  data = [], 
  type = 'line', 
  isLoading = false,
  timeRange = 'month',
  onTimeRangeChange 
}) => {
  const timeRangeOptions = [
    { value: 'week', label: '7 jours' },
    { value: 'month', label: '30 jours' },
    { value: 'quarter', label: '3 mois' },
    { value: 'year', label: '1 an' }
  ];

  const formatValue = (value, format = 'number') => {
    if (format === 'currency') {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XAF',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(value / 100);
    }
    if (format === 'percentage') {
      return `${value.toFixed(1)}%`;
    }
    return value.toLocaleString('fr-FR');
  };

  const renderChart = () => {
    // Vérifier que nous avons des données valides
    if (!data || data.length === 0) {
      return (
        <div className="h-32 flex items-center justify-center">
          <p className="text-gray-400 text-sm">Aucune donnée</p>
        </div>
      );
    }

    // Filtrer les données valides et calculer le maximum
    const validData = data.filter(item => typeof item.value === 'number' && !isNaN(item.value));
    if (validData.length === 0) {
      return (
        <div className="h-32 flex items-center justify-center">
          <p className="text-gray-400 text-sm">Données invalides</p>
        </div>
      );
    }

    const maxValue = Math.max(...validData.map(d => d.value));
    const minValue = Math.min(...validData.map(d => d.value));
    const range = maxValue - minValue;

    if (type === 'bar') {
      return (
        <div className="flex items-end justify-between h-32 space-x-0.5">
          {validData.map((item, index) => {
            const height = range > 0 ? ((item.value - minValue) / range) * 100 : 0;
            return (
              <motion.div
                key={index}
                initial={{ height: 0 }}
                animate={{ height: `${height}%` }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="bg-gradient-to-t from-primary to-primary-light rounded-t flex-1 min-w-0 mx-0.5"
                style={{ height: `${height}%` }}
              />
            );
          })}
        </div>
      );
    }

    // Line chart
    if (validData.length < 2) {
      return (
        <div className="h-32 flex items-center justify-center">
          <p className="text-gray-400 text-sm">Données insuffisantes pour le graphique</p>
        </div>
      );
    }

    return (
      <div className="relative h-32">
        <svg className="w-full h-full" viewBox="0 0 100 40">
          <defs>
            <linearGradient id={`lineGradient-${title.replace(/\s+/g, '-')}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          
          {/* Area fill */}
          <path
            d={(() => {
              const points = validData.map((item, index) => {
                const x = (index / (validData.length - 1)) * 100;
                const y = range > 0 ? 40 - ((item.value - minValue) / range) * 40 : 20;
                return `${index === 0 ? 'M' : 'L'} ${x},${y}`;
              });
              
              // Fermer le chemin pour l'aire
              const lastPoint = points[points.length - 1];
              const lastX = lastPoint.split(',')[0].split(' ')[1];
              const lastY = lastPoint.split(',')[1];
              
              return `${points.join(' ')} L ${lastX},40 L 0,40 Z`;
            })()}
            fill={`url(#lineGradient-${title.replace(/\s+/g, '-')})`}
          />
          
          {/* Line */}
          <path
            d={validData.map((item, index) => {
              const x = (index / (validData.length - 1)) * 100;
              const y = range > 0 ? 40 - ((item.value - minValue) / range) * 40 : 20;
              return `${index === 0 ? 'M' : 'L'} ${x},${y}`;
            }).join(' ')}
            stroke="#3B82F6"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {/* Points sur la ligne */}
          {validData.map((item, index) => {
            const x = (index / (validData.length - 1)) * 100;
            const y = range > 0 ? 40 - ((item.value - minValue) / range) * 40 : 20;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="2"
                fill="#3B82F6"
                className="hover:r-3 transition-all duration-200"
              />
            );
          })}
        </svg>
      </div>
    );
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <div className="flex justify-between items-center mb-4">
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
        </div>
        <div className="h-32 bg-gray-100 rounded animate-pulse"></div>
        <div className="flex justify-between mt-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
    >
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        </div>
        
        <select
          value={timeRange}
          onChange={(e) => onTimeRangeChange?.(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {timeRangeOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {data.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <BarChart3 className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-500">Aucune donnée disponible</p>
        </div>
      ) : (
        <>
          {renderChart()}
          
          <div className="flex justify-between mt-4 text-xs text-gray-500">
            {data.map((item, index) => (
              <div key={index} className="text-center flex-1 min-w-0 px-1">
                <div className="font-medium text-gray-700 truncate">
                  {formatValue(item.value, item.format)}
                </div>
                <div className="text-gray-400 truncate">
                  {item.label || item.date}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
};

export default TrendChart;
