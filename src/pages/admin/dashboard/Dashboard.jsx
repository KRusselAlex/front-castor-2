import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  Package,
  Calendar
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Composants du dashboard
import StatCard from '../../../components/admin/dashboard/StatCard';
import RecentOrders from '../../../components/admin/dashboard/RecentOrders';
import DetailedStats from '../../../components/admin/dashboard/DetailedStats';
import TrendChart from '../../../components/admin/dashboard/TrendChart';
import QuickActions from '../../../components/admin/dashboard/QuickActions';

// Hook personnalisé
import { useDashboard } from '../../../Hooks/useDashboard';

const Dashboard = () => {
  const navigate = useNavigate();
  const [timeRange, setTimeRange] = useState('month');
  
  // Utiliser le hook personnalisé pour gérer les données
  const {
    isLoading,
    stats,
    recentOrders,
    alerts,
    trendData,
    error,
    hasData
  } = useDashboard(timeRange);

  const handleViewAllOrders = () => {
    navigate('/admin/orders');
  };

  const handleStatCardClick = (statType) => {
    switch (statType) {
      case 'sales':
        navigate('/admin/payments');
        break;
      case 'orders':
        navigate('/admin/orders');
        break;
      case 'customers':
        navigate('/admin/clients');
        break;
      case 'products':
        navigate('/admin/products');
        break;
      default:
        break;
    }
  };

  const statCards = [
    {
      title: "Ventes totales",
      value: stats.totalSales,
      change: 12.5,
      trend: "up",
      icon: DollarSign,
      color: "bg-green-100 text-green-600",
      onClick: () => handleStatCardClick('sales')
    },
    {
      title: "Commandes",
      value: stats.totalOrders,
      change: 8.2,
      trend: "up",
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-600",
      onClick: () => handleStatCardClick('orders')
    },
    {
      title: "Clients",
      value: stats.totalCustomers,
      change: -2.4,
      trend: "down",
      icon: Users,
      color: "bg-purple-100 text-purple-600",
      onClick: () => handleStatCardClick('customers')
    },
    {
      title: "Produits",
      value: stats.totalProducts,
      change: 5.7,
      trend: "up",
      icon: Package,
      color: "bg-orange-100 text-orange-600",
      onClick: () => handleStatCardClick('products')
    }
  ];

  // Afficher un message d'erreur si nécessaire
  if (error && !isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">
            Erreur de chargement
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors duration-200"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête du dashboard */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Tableau de bord</h1>
          <p className="text-gray-600 mt-1">
            Vue d'ensemble de votre activité commerciale
            {!hasData && !isLoading && (
              <span className="text-orange-600 ml-2">
                • Commencez par ajouter des produits et des clients
              </span>
            )}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Sélecteur de période */}
          <div className="flex items-center space-x-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="text-sm border-none outline-none focus:ring-0 bg-transparent"
            >
              <option value="week">7 jours</option>
              <option value="month">30 jours</option>
              <option value="quarter">3 mois</option>
              <option value="year">1 an</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Cartes de statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <StatCard
            key={index}
            {...stat}
            isLoading={isLoading}
          />
        ))}
      </div>

      {/* Graphiques de tendances */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TrendChart
          title="Évolution des ventes"
          data={trendData.sales}
          type="line"
          isLoading={isLoading}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
        />
        
        <TrendChart
          title="Évolution des commandes"
          data={trendData.orders}
          type="bar"
          isLoading={isLoading}
          timeRange={timeRange}
          onTimeRangeChange={setTimeRange}
        />
      </div>

      {/* Contenu principal en 2 colonnes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Colonne gauche - Commandes récentes */}
        <div className="lg:col-span-2">
          <RecentOrders
            orders={recentOrders}
            isLoading={isLoading}
            onViewAll={handleViewAllOrders}
          />
        </div>
        
        {/* Colonne droite - Alertes */}
        <div className="space-y-6">
          <DetailedStats
            stats={stats}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 