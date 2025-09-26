import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { fetchOrders } from '../services/orderService';
import { fetchClients } from '../services/clientService';
import { fetchProducts } from '../services/productService';
import { adminPaymentService } from '../services/adminPaymentService';

export const useDashboard = (timeRange = 'month') => {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [trendData, setTrendData] = useState({
    sales: [],
    orders: [],
    customers: []
  });
  const [error, setError] = useState(null);

  // Calculer les statistiques à partir des données brutes
  const calculateStats = useCallback((ordersData, clientsData, productsData, paymentsData) => {
    const totalSales = paymentsData.payments?.reduce((sum, payment) => {
      if (payment.status === 'success' || payment.status === 'completed') {
        return sum + (payment.amount || 0);
      }
      return sum;
    }, 0) || 0;

    const totalOrders = ordersData.orders?.length || 0;
    const totalCustomers = clientsData.users?.length || 0;
    const totalProducts = productsData.products?.length || 0;

    return {
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts
    };
  }, []);

  // Générer des données de tendances simulées
  const generateTrendData = useCallback((baseValue, variation = 0.1, days) => {
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const randomVariation = 1 + (Math.random() - 0.5) * variation;
      data.push({
        date: date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        value: Math.round(baseValue * randomVariation),
        format: baseValue > 1000 ? 'currency' : 'number'
      });
    }
    return data;
  }, []);

  // Générer des alertes basées sur les données
  const generateAlerts = useCallback((stats, navigate) => {
    const alerts = [];
    
    if (stats.totalOrders === 0) {
      alerts.push({
        id: 'no-orders',
        type: 'info',
        title: 'Aucune commande',
        message: 'Aucune commande n\'a été passée pour le moment.',
        timestamp: new Date().toISOString()
      });
    }
    
    if (stats.totalProducts === 0) {
      alerts.push({
        id: 'no-products',
        type: 'warning',
        title: 'Aucun produit',
        message: 'Ajoutez des produits pour commencer à vendre.',
        timestamp: new Date().toISOString(),
        action: {
          label: 'Ajouter',
          onClick: () => navigate('/admin/products/create')
        }
      });
    }

    if (stats.totalCustomers === 0) {
      alerts.push({
        id: 'no-customers',
        type: 'info',
        title: 'Aucun client',
        message: 'Aucun client n\'est encore inscrit.',
        timestamp: new Date().toISOString()
      });
    }

    // Alerte si les ventes sont faibles
    if (stats.totalSales > 0 && stats.totalSales < 10000) {
      alerts.push({
        id: 'low-sales',
        type: 'warning',
        title: 'Ventes faibles',
        message: 'Les ventes sont en dessous de la moyenne attendue.',
        timestamp: new Date().toISOString(),
        action: {
          label: 'Analyser',
          onClick: () => navigate('/admin/payments')
        }
      });
    }

    return alerts;
  }, []);

  // Charger les données du dashboard
  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Charger les données en parallèle pour de meilleures performances
      const [
        ordersData,
        clientsData,
        productsData,
        paymentsData
      ] = await Promise.all([
        fetchOrders({ page: 1, limit: 5 }),
        fetchClients({ page: 1, limit: 1000 }),
        fetchProducts({}, 1, 1000),
        adminPaymentService.getAllPayments(1, 1000)
      ]);

      // Calculer les statistiques
      const calculatedStats = calculateStats(ordersData, clientsData, productsData, paymentsData);
      setStats(calculatedStats);

      // Commandes récentes
      setRecentOrders(ordersData.orders || []);

      // Déterminer le nombre de jours selon la période
      const days = timeRange === 'week' ? 7 : timeRange === 'month' ? 30 : timeRange === 'quarter' ? 90 : 365;

      // Générer les données de tendances
      setTrendData({
        sales: generateTrendData(calculatedStats.totalSales / days, 0.2, days),
        orders: generateTrendData(calculatedStats.totalOrders / days, 0.15, days),
        customers: generateTrendData(calculatedStats.totalCustomers / days, 0.1, days)
      });

      // Générer les alertes
      const generatedAlerts = generateAlerts(calculatedStats, window.navigate || (() => {}));
      setAlerts(generatedAlerts);

    } catch (error) {
      console.error('Erreur lors du chargement du dashboard:', error);
      setError(error.message || 'Erreur lors du chargement des données');
      toast.error('Erreur lors du chargement des données du dashboard');
    } finally {
      setIsLoading(false);
    }
  }, [timeRange, calculateStats, generateTrendData, generateAlerts]);

  // Actualiser les données
  const refreshData = useCallback(() => {
    loadDashboardData();
    toast.success('Dashboard actualisé');
  }, [loadDashboardData]);

  // Charger les données au montage et quand la période change
  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  return {
    // État
    isLoading,
    stats,
    recentOrders,
    alerts,
    trendData,
    error,
    
    // Actions
    loadDashboardData,
    refreshData,
    
    // Utilitaires
    hasData: stats.totalOrders > 0 || stats.totalProducts > 0 || stats.totalCustomers > 0
  };
};
