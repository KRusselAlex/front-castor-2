import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell,
  BellRing,
  CheckCircle,
  AlertCircle,
  ShoppingCart,
  Package,
  MessageSquare,
  Trash2,
  Filter,
  Search
} from 'lucide-react';

const Notifications = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Données mockées pour les notifications
  const notifications = [
    {
      id: "NOT001",
      type: "commande",
      title: "Nouvelle commande",
      message: "Une nouvelle commande a été passée par Jean Dupont",
      status: "Non lu",
      date: "2024-01-30 14:30",
      orderId: "CMD001",
      priority: "Haute"
    },
    {
      id: "NOT002",
      type: "stock",
      title: "Rupture de stock",
      message: "Le produit iPhone 13 Pro est en rupture de stock",
      status: "En cours",
      date: "2024-01-30 13:15",
      productId: "PRD001",
      priority: "Moyenne"
    },
    {
      id: "NOT003",
      type: "message",
      title: "Nouveau message",
      message: "Nouveau message de Marie Martin concernant sa commande",
      status: "Résolu",
      date: "2024-01-30 12:00",
      messageId: "MSG001",
      priority: "Basse"
    }
  ];

  const typeOptions = [
    { value: "all", label: "Tous" },
    { value: "commande", label: "Commandes" },
    { value: "stock", label: "Stock" },
    { value: "message", label: "Messages" }
  ];

  const statusOptions = [
    { value: "all", label: "Tous" },
    { value: "unread", label: "Non lu" },
    { value: "in_progress", label: "En cours" },
    { value: "resolved", label: "Résolu" }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Non lu":
        return "bg-blue-100 text-blue-600";
      case "En cours":
        return "bg-yellow-100 text-yellow-600";
      case "Résolu":
        return "bg-green-100 text-green-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Haute":
        return "text-red-600";
      case "Moyenne":
        return "text-yellow-600";
      case "Basse":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "commande":
        return <ShoppingCart className="w-5 h-5 text-blue-600" />;
      case "stock":
        return <Package className="w-5 h-5 text-yellow-600" />;
      case "message":
        return <MessageSquare className="w-5 h-5 text-green-600" />;
      default:
        return <Bell className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2">
            <BellRing className="w-4 h-4" />
            Marquer tout comme lu
          </button>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher une notification..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <select
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filtres
            </button>
          </div>
        </div>
      </div>

      {/* Liste des notifications */}
      <div className="space-y-4">
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="p-2 bg-gray-100 rounded-lg">
                  {getTypeIcon(notification.type)}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{notification.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>{notification.date}</span>
                    <span className={`font-medium ${getPriorityColor(notification.priority)}`}>
                      {notification.priority}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </button>
                <button className="p-2 hover:bg-gray-100 rounded-lg">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(notification.status)}`}>
                  {notification.status === "Non lu" ? (
                    <Bell className="w-4 h-4" />
                  ) : notification.status === "En cours" ? (
                    <AlertCircle className="w-4 h-4" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  {notification.status}
                </span>
                {notification.orderId && (
                  <span className="text-sm text-gray-500">
                    ID: {notification.orderId}
                  </span>
                )}
                {notification.productId && (
                  <span className="text-sm text-gray-500">
                    ID: {notification.productId}
                  </span>
                )}
                {notification.messageId && (
                  <span className="text-sm text-gray-500">
                    ID: {notification.messageId}
                  </span>
                )}
              </div>
              <button className="text-sm text-[#8B4513] hover:text-[#6B3410]">
                Voir les détails
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Notifications; 