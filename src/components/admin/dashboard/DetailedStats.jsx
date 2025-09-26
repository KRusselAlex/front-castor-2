import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock, DollarSign, Package, Users, Activity, Target, BarChart3, Mail, Tag, Gift, Eye, MousePointer } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCategoriesAsync } from '../../../store/categorySlice';
import { fetchCouponsAsync } from '../../../store/couponSlice';
import { newsletterService } from '../../../services/newsletterService';

const DetailedStats = ({ stats = {}, isLoading = false }) => {
  const dispatch = useDispatch();
  const [newsletterCount, setNewsletterCount] = useState(0);

  // Récupérer les données depuis les stores Redux
  const categories = useSelector((state) => state.categories?.items || []);
  const coupons = useSelector((state) => state.coupons?.coupons || []);
  const categoriesStatus = useSelector((state) => state.categories?.status || 'idle');
  const couponsStatus = useSelector((state) => state.coupons?.loading || false);

  // Charger les données au montage
  useEffect(() => {
    // Charger les catégories si pas encore chargées
    if (categoriesStatus === 'idle') {
      dispatch(fetchCategoriesAsync());
    }
    
    // Charger les coupons si pas encore chargés
    if (!couponsStatus) {
      dispatch(fetchCouponsAsync('active'));
    }
  }, [dispatch, categoriesStatus, couponsStatus]);

  // Charger les données newsletter une seule fois
  useEffect(() => {
    const loadNewsletterCount = async () => {
      try {
        const response = await newsletterService.getAllSubscribers(1, 1000);
        setNewsletterCount(response.subscribers?.length || 0);
      } catch (error) {
        console.error('Erreur newsletter:', error);
        setNewsletterCount(0);
      }
    };

    loadNewsletterCount();
  }, []); // Dépendances vides = exécution unique

  const formatValue = (val) => {
    if (typeof val === 'number') {
      if (val > 1000) {
        return new Intl.NumberFormat('fr-FR', {
          style: 'currency',
          currency: 'XAF'
        }).format(val / 100);
      }
      return val.toLocaleString('fr-FR');
    }
    return val || '0';
  };

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
      >
        <div className="flex items-center space-x-2 mb-6">
          <div className="w-6 h-6 bg-gray-200 rounded animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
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

  // Métriques basées sur les données réelles
  const getMetrics = () => {
    const metrics = [];

    // Métriques de base si les données existent
    if (stats.totalSales > 0 && stats.totalOrders > 0) {
      metrics.push({
        title: "Panier moyen",
        value: formatValue(stats.totalSales / stats.totalOrders),
        icon: DollarSign,
        color: "bg-green-100 text-green-600",
        subtitle: "Montant moyen par commande"
      });
    }

    if (stats.totalCustomers > 0 && stats.totalOrders > 0) {
      metrics.push({
        title: "Taux de conversion",
        value: `${((stats.totalOrders / stats.totalCustomers) * 100).toFixed(1)}%`,
        icon: TrendingUp,
        color: "bg-blue-100 text-blue-600",
        subtitle: "Commandes par client"
      });
    }

    // Newsletter - données réelles
    metrics.push({
      title: "Abonnés newsletter",
      value: newsletterCount.toLocaleString('fr-FR'),
      icon: Mail,
      color: newsletterCount > 0 ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-600",
      subtitle: newsletterCount > 0 ? "Abonnés actifs" : "Aucun abonné"
    });

    // Catégories - données réelles depuis Redux
    metrics.push({
      title: "Catégories actives",
      value: categories.length.toString(),
      icon: Tag,
      color: categories.length > 0 ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-600",
      subtitle: categories.length > 0 ? "Catégories disponibles" : "Aucune catégorie"
    });

    // Codes promo - données réelles depuis Redux
    metrics.push({
      title: "Codes promo actifs",
      value: coupons.length.toString(),
      icon: Gift,
      color: coupons.length > 0 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600",
      subtitle: coupons.length > 0 ? "Codes disponibles" : "Aucun code promo"
    });

    return metrics;
  };

  const getActivityOverview = () => {
    const activity = [];

    // Newsletter
    activity.push({
      type: "newsletter",
      count: newsletterCount.toLocaleString('fr-FR'),
      icon: Mail,
      color: newsletterCount > 0 ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-600",
      trend: newsletterCount > 0 ? "Abonnés" : "Aucun"
    });

    // Catégories
    activity.push({
      type: "catégories",
      count: categories.length.toString(),
      icon: Tag,
      color: categories.length > 0 ? "bg-indigo-100 text-indigo-600" : "bg-gray-100 text-gray-600",
      trend: categories.length > 0 ? "Actives" : "Aucune"
    });

    // Codes promo
    activity.push({
      type: "codes promo",
      count: coupons.length.toString(),
      icon: Gift,
      color: coupons.length > 0 ? "bg-pink-100 text-pink-600" : "bg-gray-100 text-gray-600",
      trend: coupons.length > 0 ? "Disponibles" : "Aucun"
    });

    return activity;
  };

  const metrics = getMetrics();
  const recentActivity = getActivityOverview();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-white to-gray-50/50 rounded-xl shadow-lg border border-gray-200/60 p-5 backdrop-blur-sm"
    >
      <div className="flex items-center space-x-3 mb-5">
        <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-md">
          <BarChart3 className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
          Métriques avancées
        </h2>
      </div>
      
      {/* Métriques principales */}
      <div className="space-y-3 mb-5">
        {metrics.map((metric, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group flex items-center justify-between p-3 rounded-xl bg-white/80 hover:bg-white shadow-sm hover:shadow-md border border-gray-100 hover:border-gray-200 transition-all duration-300 hover:scale-[1.02]"
          >
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300 ${metric.color}`}>
                <metric.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900 group-hover:text-gray-700 transition-colors">{metric.title}</div>
                <div className="text-xs text-gray-500 group-hover:text-gray-600 transition-colors">{metric.subtitle}</div>
              </div>
            </div>
            <div className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-600 transition-all duration-300">
              {metric.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Vue d'ensemble avec toutes les données */}
      <div className="border-t border-gray-200/60 pt-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
          <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mr-2"></div>
          Vue d'ensemble
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {recentActivity.map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="group text-center p-3 rounded-xl bg-white/80 hover:bg-white shadow-sm hover:shadow-md border border-gray-100 hover:border-gray-200 transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              <div className={`p-2 rounded-xl shadow-sm group-hover:shadow-md transition-all duration-300 ${item.color} w-fit mx-auto mb-2 group-hover:scale-110`}>
                <item.icon className="w-4 h-4" />
              </div>
              <div className="text-base font-bold text-gray-900 group-hover:text-gray-700 transition-colors">{item.count}</div>
              <div className="text-xs text-gray-500 capitalize group-hover:text-gray-600 transition-colors">{item.type}</div>
              <div className="text-xs font-semibold text-green-600 mt-1 bg-green-50 px-2 py-1 rounded-full group-hover:bg-green-100 transition-colors">
                {item.trend}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default DetailedStats;
