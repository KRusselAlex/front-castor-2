import React from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Users, 
  Package, 
  ShoppingCart, 
  Settings, 
  FileText,
  MessageSquare,
  Bell
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      id: 'add-product',
      title: 'Ajouter un produit',
      description: 'Créer un nouveau produit',
      icon: Package,
      color: 'bg-blue-100 text-blue-600',
      route: '/admin/products/create',
      action: () => navigate('/admin/products/create')
    },
    {
      id: 'add-client',
      title: 'Ajouter un client',
      description: 'Créer un nouveau compte client',
      icon: Users,
      color: 'bg-green-100 text-green-600',
      route: '/admin/clients/create',
      action: () => navigate('/admin/clients/create')
    },
    {
      id: 'view-orders',
      title: 'Voir les commandes',
      description: 'Gérer les commandes en cours',
      icon: ShoppingCart,
      color: 'bg-purple-100 text-purple-600',
      route: '/admin/orders',
      action: () => navigate('/admin/orders')
    },
    {
      id: 'create-coupon',
      title: 'Créer un coupon',
      description: 'Générer un code promo',
      icon: FileText,
      color: 'bg-orange-100 text-orange-600',
      route: '/admin/coupons/create',
      action: () => navigate('/admin/coupons/create')
    },
    {
      id: 'newsletter',
      title: 'Newsletter',
      description: 'Gérer les abonnements',
      icon: MessageSquare,
      color: 'bg-pink-100 text-pink-600',
      route: '/admin/newsletter',
      action: () => navigate('/admin/newsletter')
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Configurer les alertes',
      icon: Bell,
      color: 'bg-indigo-100 text-indigo-600',
      route: '/admin/notifications',
      action: () => navigate('/admin/notifications')
    },
    {
      id: 'settings',
      title: 'Paramètres',
      description: 'Configurer l\'application',
      icon: Settings,
      color: 'bg-gray-100 text-gray-600',
      route: '/admin/settings',
      action: () => navigate('/admin/settings')
    },
    {
      id: 'reports',
      title: 'Rapports',
      description: 'Générer des statistiques',
      icon: FileText,
      color: 'bg-teal-100 text-teal-600',
      route: '/admin/reports',
      action: () => navigate('/admin/reports')
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
    >
      <div className="flex items-center space-x-2 mb-6">
        <Plus className="w-6 h-6 text-gray-600" />
        <h2 className="text-lg font-semibold text-gray-800">Actions rapides</h2>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {actions.map((action, index) => (
          <motion.button
            key={action.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={action.action}
            className="group p-4 rounded-lg border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200 text-left bg-white hover:bg-gray-50"
          >
            <div className={`p-3 rounded-lg ${action.color} w-fit mb-3 group-hover:scale-110 transition-transform duration-200`}>
              <action.icon className="w-5 h-5" />
            </div>
            
            <h3 className="font-medium text-gray-800 text-sm mb-1 group-hover:text-primary transition-colors duration-200">
              {action.title}
            </h3>
            
            <p className="text-xs text-gray-500 group-hover:text-gray-600 transition-colors duration-200">
              {action.description}
            </p>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
};

export default QuickActions;
