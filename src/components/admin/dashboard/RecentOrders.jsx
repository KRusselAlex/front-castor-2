import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Clock, CheckCircle, AlertCircle, XCircle, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../../../utils/priceUtils';

const RecentOrders = ({ orders = [], isLoading = false, onViewAll }) => {
  const navigate = useNavigate();

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered':
      case 'livré':
      case 'livrée':
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending':
      case 'en_attente':
      case 'en attente':
      case 'processing':
      case 'en_cours':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'cancelled':
      case 'annulé':
      case 'annulée':
      case 'failed':
      case 'échouée':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'payée':
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case 'remboursée':
      case 'refunded':
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "En attente":
      case "en_attente":
      case "en attente":
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "Payée":
      case "payée":
      case "paid":
        return "bg-blue-100 text-blue-800";
      case "Livrée":
      case "livrée":
      case "delivered":
      case "completed":
        return "bg-green-100 text-green-800";
      case "Annulée":
      case "annulée":
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "Échouée":
      case "échouée":
      case "failed":
        return "bg-red-100 text-red-800";
      case "Remboursée":
      case "remboursée":
      case "refunded":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleOrderClick = (orderId) => {
    navigate(`/admin/orders/${orderId}`);
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <div className="flex justify-between items-center mb-6">
          <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
          <div className="h-8 bg-gray-200 rounded w-20 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-gray-100 rounded-lg"></div>
            </div>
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
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-2">
          <Package className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-gray-800">Commandes récentes</h2>
        </div>
        <button 
          onClick={onViewAll}
          className="text-sm text-primary hover:text-primary-dark font-medium transition-colors duration-200"
        >
          Voir tout
        </button>
      </div>
      
      {orders.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <Clock className="w-12 h-12 mx-auto" />
          </div>
          <p className="text-gray-500">Aucune commande récente</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order, index) => (
            <motion.div
              key={order._id || order.id || index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all duration-200 cursor-pointer group"
              onClick={() => handleOrderClick(order._id || order.id)}
            >
              <div className="flex items-center space-x-4 flex-1">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(order.status)}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                    {order.status || 'En attente'}
                  </span>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-900">
                      #{order._id?.slice(-8) || order.id?.slice(-8) || 'N/A'}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-sm text-gray-600 truncate">
                      {order.customer?.first_name && order.customer?.last_name 
                        ? `${order.customer.first_name} ${order.customer.last_name}`
                        : order.customer?.email || 'Client inconnu'
                      }
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {order.items?.length || 0} article(s) • {formatDate(order.createdAt || order.created_at)}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <span className="text-sm font-semibold text-gray-900">
                  {formatPrice(order.total_amount || order.totalAmount || order.amount)}
                </span>
                <Eye className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors duration-200" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default RecentOrders;
