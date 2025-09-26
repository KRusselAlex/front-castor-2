import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit,
  Trash2,
  Percent,
  Calendar,
  Users,
  ShoppingBag,
  CheckCircle,
  XCircle,
  Clock,
  Eye
} from 'lucide-react';
import { 
  fetchCouponsAsync, 
  createCouponAsync, 
  updateCouponAsync, 
  deleteCouponAsync,
  clearError,
  clearSuccess
} from '../../../store/couponSlice';
import CouponModal from './CouponModal';
import DeleteCouponModal from './DeleteCouponModal';

const Coupons = () => {
  const dispatch = useDispatch();
  const { coupons, loading, error, success } = useSelector(state => state.coupons);
  const navigate = useNavigate();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [couponToDelete, setCouponToDelete] = useState(null);

  // Fonction utilitaire pour normaliser les IDs
  const normalizeId = (coupon) => {
    return coupon._id || coupon.id || `temp-${Math.random()}`;
  };

  // Fonction utilitaire pour obtenir une clé unique
  const getUniqueKey = (coupon, index) => {
    const id = normalizeId(coupon);
    return `${id}-${index}`;
  };

  // Debug: Afficher les IDs des coupons pour vérifier qu'il n'y a pas de doublons
  useEffect(() => {
    if (coupons.length > 0) {
      const ids = coupons.map(c => normalizeId(c));
      const uniqueIds = new Set(ids);
      // Vérification des doublons silencieuse
    }
  }, [coupons]);

  useEffect(() => {
    dispatch(fetchCouponsAsync(selectedStatus));
  }, [dispatch, selectedStatus]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
    if (success) {
      // Afficher le toast approprié selon le contexte
      if (editingCoupon) {
        toast.success('Coupon mis à jour avec succès !');
      } else if (couponToDelete) {
        toast.success('Coupon supprimé avec succès !');
      } else {
        toast.success('Coupon créé avec succès !');
      }
      dispatch(clearSuccess());
    }
  }, [error, success, dispatch, editingCoupon, couponToDelete]);

  const handleCreateCoupon = () => {
    setEditingCoupon(null);
    setIsModalOpen(true);
  };

  const handleEditCoupon = (coupon) => {
    setEditingCoupon(coupon);
    setIsModalOpen(true);
  };

  const handleViewCoupon = (coupon) => {
    navigate(`/admin/coupons/${coupon._id || coupon.id}`);
  };

  const handleDeleteCoupon = (coupon) => {
    setCouponToDelete(coupon);
    setIsDeleteModalOpen(true);
  };

  const handleSaveCoupon = async (couponData) => {
    try {
      if (editingCoupon) {
        await dispatch(updateCouponAsync(couponData)).unwrap();
        // Le toast sera géré par Redux, pas besoin d'en afficher un ici
      } else {
        await dispatch(createCouponAsync(couponData)).unwrap();
        // Le toast sera géré par Redux, pas besoin d'en afficher un ici
      }
      setIsModalOpen(false);
      setEditingCoupon(null);
      dispatch(fetchCouponsAsync(selectedStatus));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
    }
  };

  const handleConfirmDelete = async (coupon) => {
    try {
      const couponId = normalizeId(coupon);
      await dispatch(deleteCouponAsync(couponId)).unwrap();
      // Le toast sera géré par Redux, pas besoin d'en afficher un ici
      dispatch(fetchCouponsAsync(selectedStatus));
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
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

  const filteredCoupons = coupons.filter(coupon => {
    const matchesSearch = coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         coupon.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  if (loading && coupons.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Promotions</h1>
        <div className="flex gap-2">
          <button 
            onClick={handleCreateCoupon}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nouvelle promotion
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
                placeholder="Rechercher une promotion..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">Tous</option>
              <option value="active">Actif</option>
              <option value="expired">Expiré</option>
              <option value="upcoming">À venir</option>
            </select>
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors">
              <Filter className="w-4 h-4" />
              Filtres
            </button>
          </div>
        </div>
      </div>

      {/* Liste des promotions */}
      {filteredCoupons.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Percent className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">Aucun coupon trouvé</h3>
          <p className="text-gray-500">
            {searchQuery || selectedStatus !== 'all' 
              ? 'Aucun coupon ne correspond à vos critères de recherche.'
              : 'Commencez par créer votre premier coupon.'
            }
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCoupons.map((coupon, index) => (
            <motion.div
              key={getUniqueKey(coupon, index)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Percent className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{coupon.code}</h3>
                    <p className="text-sm text-gray-500">{coupon.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleViewCoupon(coupon)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Voir les détails"
                  >
                    <Eye className="w-4 h-4 text-blue-600" />
                  </button>
                  <button 
                    onClick={() => handleEditCoupon(coupon)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Modifier"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteCoupon(coupon)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Réduction</span>
                  <span className="font-medium text-primary">{coupon.discount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Achat minimum</span>
                  <span className="font-medium">{coupon.minPurchase}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Réduction max</span>
                  <span className="font-medium">{coupon.maxDiscount}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="w-4 h-4" />
                    <span>Période</span>
                  </div>
                  <div className="text-sm">
                    {coupon.startDate} - {coupon.endDate}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users className="w-4 h-4" />
                    <span>Utilisations</span>
                  </div>
                  <div className="text-sm">
                    {coupon.usedCount} / {coupon.usageLimit}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Statut</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(coupon.status)}`}>
                    {getStatusIcon(coupon.status)}
                    {coupon.status}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal de création/édition */}
      <CouponModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCoupon(null);
        }}
        coupon={editingCoupon}
        onSave={handleSaveCoupon}
      />

      {/* Modal de confirmation de suppression */}
      <DeleteCouponModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        coupon={couponToDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default Coupons; 