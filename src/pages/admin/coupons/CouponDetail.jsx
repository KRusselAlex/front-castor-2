import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Percent, 
  Calendar, 
  Users, 
  TrendingUp, 
  DollarSign,
  ShoppingBag,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useDispatch } from 'react-redux';
import { deleteCouponAsync } from '../../../store/couponSlice';
import DeleteCouponModal from './DeleteCouponModal';

const CouponDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [coupon, setCoupon] = useState(null);
  const [usageHistory, setUsageHistory] = useState([]);
  const [usageStats, setUsageStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadCouponData();
    }
  }, [id]);

  const loadCouponData = async () => {
    setLoading(true);
    try {
      // Charger les détails du coupon
      const couponResponse = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/coupons/${id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
          'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key'
        }
      });
      
      if (couponResponse.ok) {
        const couponData = await couponResponse.json();
        setCoupon(couponData);
        
        // Charger l'historique d'utilisation
        const historyResponse = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/coupons/${id}/usage`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key'
          }
        });
        
        if (historyResponse.ok) {
          const history = await historyResponse.json();
          setUsageHistory(history);
        }

        // Charger les statistiques
        const statsResponse = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:3001'}/api/coupons/${id}/stats`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
            'API-Key': process.env.REACT_APP_API_KEY || 'your-api-key'
          }
        });
        
        if (statsResponse.ok) {
          const stats = await statsResponse.json();
          setUsageStats(stats);
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement des données du coupon:', error);
      toast.error('Erreur lors du chargement des données du coupon');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/admin/coupons/edit/${id}`);
  };

  const handleDelete = () => {
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await dispatch(deleteCouponAsync(id)).unwrap();
      toast.success('Coupon supprimé avec succès !');
      navigate('/admin/coupons');
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('Erreur lors de la suppression du coupon');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Actif":
        return "bg-green-100 text-green-600";
      case "Expiré":
        return "bg-red-100 text-red-600";
      case "À venir":
        return "bg-blue-100 text-blue-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Actif":
        return <CheckCircle className="w-4 h-4" />;
      case "Expiré":
        return <XCircle className="w-4 h-4" />;
      case "À venir":
        return <Clock className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!coupon) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Coupon non trouvé</h2>
        <button
          onClick={() => navigate('/admin/coupons')}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
        >
          Retour aux coupons
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/coupons')}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">{coupon.code}</h1>
            <p className="text-gray-600">{coupon.description}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={handleEdit}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Modifier
          </button>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Supprimer
          </button>
        </div>
      </div>

      {/* Informations principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Percent className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Réduction</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Type</span>
              <span className="font-medium">{coupon.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Valeur</span>
              <span className="font-medium text-primary">{coupon.discount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Achat minimum</span>
              <span className="font-medium">{coupon.minPurchase}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Réduction max</span>
              <span className="font-medium">{coupon.maxDiscount}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Période</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Début</span>
              <span className="font-medium">{coupon.startDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Fin</span>
              <span className="font-medium">{coupon.endDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Statut</span>
              <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(coupon.status)}`}>
                {getStatusIcon(coupon.status)}
                {coupon.status}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Utilisation</h3>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Utilisé</span>
              <span className="font-medium">{coupon.usedCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Limite</span>
              <span className="font-medium">{coupon.usageLimit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Disponible</span>
              <span className="font-medium">
                {coupon.usageLimit === 'Illimité' ? '∞' : Math.max(0, coupon.usageLimit - coupon.usedCount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Statistiques d'utilisation */}
      {usageStats && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Statistiques d'utilisation</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-blue-600">Utilisations</span>
              </div>
              <p className="text-2xl font-bold text-blue-800">{usageStats.totalUsage}</p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <span className="text-sm text-green-600">Montant total</span>
              </div>
              <p className="text-2xl font-bold text-green-800">{usageStats.totalAmount.toLocaleString()} XAF</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
                <span className="text-sm text-purple-600">Valeur moyenne</span>
              </div>
              <p className="text-2xl font-bold text-purple-800">{usageStats.averageOrderValue.toLocaleString()} XAF</p>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-orange-600" />
                <span className="text-sm text-orange-600">Utilisateurs uniques</span>
              </div>
              <p className="text-2xl font-bold text-orange-800">{usageStats.uniqueUsers}</p>
            </div>
          </div>
        </div>
      )}

      {/* Historique des utilisations */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Historique des utilisations</h2>
        {usageHistory.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-16 h-16 mx-auto mb-2 text-gray-300" />
            <p>Aucune utilisation enregistrée</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {usageHistory.map((order, index) => (
              <div 
                key={index} 
                className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:bg-gray-100 hover:border-gray-300 cursor-pointer transition-all duration-200 group"
                onClick={() => navigate(`/admin/orders/${order._id || order.id}`)}
                title="Cliquer pour voir les détails de la commande"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900">
                        Commande {order.reference}
                      </p>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-primary transition-colors" />
                    </div>
                    <p className="text-sm text-gray-600">
                      {order.client?.email || 'Email non disponible'} • {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-medium text-gray-800">
                      {order.totalAmount.toLocaleString()} XAF
                    </p>
                    <p className="text-sm text-gray-600">
                      Statut: {order.status}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal de suppression */}
      <DeleteCouponModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        coupon={coupon}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default CouponDetail;
