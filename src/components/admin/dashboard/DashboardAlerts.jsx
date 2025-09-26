import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Info, CheckCircle, XCircle, Bell } from 'lucide-react';

const DashboardAlerts = ({ alerts = [], isLoading = false }) => {
  const getAlertIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'warning':
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'error':
      case 'danger':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getAlertColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'warning':
        return 'border-yellow-200 bg-yellow-50';
      case 'error':
      case 'danger':
        return 'border-red-200 bg-red-50';
      case 'success':
        return 'border-green-200 bg-green-50';
      case 'info':
      default:
        return 'border-blue-200 bg-blue-50';
    }
  };

  const getAlertTextColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'warning':
        return 'text-yellow-800';
      case 'error':
      case 'danger':
        return 'text-red-800';
      case 'success':
        return 'text-green-800';
      case 'info':
      default:
        return 'text-blue-800';
    }
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-6 h-6 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-gray-100 rounded-lg"></div>
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (alerts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <div className="flex items-center space-x-2 mb-4">
          <Bell className="w-6 h-6 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-800">Alertes</h2>
        </div>
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <CheckCircle className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-500">Aucune alerte en cours</p>
          <p className="text-sm text-gray-400 mt-1">Tout fonctionne correctement</p>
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
      <div className="flex items-center space-x-2 mb-4">
        <Bell className="w-6 h-6 text-gray-600" />
        <h2 className="text-lg font-semibold text-gray-800">Alertes</h2>
        {alerts.length > 0 && (
          <span className="bg-red-100 text-red-600 text-xs font-medium px-2 py-1 rounded-full">
            {alerts.length}
          </span>
        )}
      </div>
      
      <div className="space-y-3">
        {alerts.map((alert, index) => (
          <motion.div
            key={alert.id || index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-lg border ${getAlertColor(alert.type)}`}
          >
            <div className="flex items-start space-x-3">
              {getAlertIcon(alert.type)}
              <div className="flex-1 min-w-0">
                <h3 className={`text-sm font-medium ${getAlertTextColor(alert.type)} mb-1`}>
                  {alert.title || 'Alerte'}
                </h3>
                <p className={`text-sm ${getAlertTextColor(alert.type)} opacity-90`}>
                  {alert.message || alert.description}
                </p>
                {alert.timestamp && (
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(alert.timestamp).toLocaleDateString('fr-FR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                )}
              </div>
              {alert.action && (
                <button
                  onClick={alert.action.onClick}
                  className={`text-xs font-medium px-3 py-1 rounded-md transition-colors duration-200 ${
                    alert.type === 'warning' || alert.type === 'error'
                      ? 'bg-white text-yellow-700 hover:bg-yellow-100'
                      : 'bg-white text-blue-700 hover:bg-blue-100'
                  }`}
                >
                  {alert.action.label}
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default DashboardAlerts;
