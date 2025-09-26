import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { newsletterService } from '../../../services/newsletterService';
import { toast } from 'react-toastify';
import CampaignCreator from '../../../components/admin/CampaignCreator';
import { 
  FaUsers,
  FaEnvelope,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
  FaTrash,
  FaDownload,
  FaSearch,
  FaFilter,
  FaPlus,
  FaEnvelopeOpen,
  FaTimes
} from 'react-icons/fa';

const Newsletter = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [itemsPerPage] = useState(20);
  const [showCampaignCreator, setShowCampaignCreator] = useState(false);

  useEffect(() => {
    fetchData();
  }, [currentPage, searchTerm, statusFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [subscribersData, statsData] = await Promise.all([
        newsletterService.getAllSubscribers(currentPage, itemsPerPage),
        newsletterService.getNewsletterStats()
      ]);

      setSubscribers(subscribersData.subscribers);
      setTotalPages(subscribersData.totalPages);
      setStats(statsData);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubscriber = async (email) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer l'abonné ${email} ?`)) {
      return;
    }

    try {
      await newsletterService.deleteSubscriber(email);
      toast.success('Abonné supprimé avec succès');
      fetchData();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleExportCSV = () => {
    const headers = ['Email', 'Statut', 'Date d\'inscription', 'Source', 'Tags'];
    const csvContent = [
      headers.join(','),
      ...subscribers.map(sub => [
        sub.email,
        sub.status,
        new Date(sub.subscribedAt).toLocaleDateString('fr-FR'),
        sub.source,
        sub.tags.join(';')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCampaignSent = () => {
    setShowCampaignCreator(false);
    fetchData(); // Rafraîchir les données
  };

  const filteredSubscribers = subscribers.filter(sub => {
    const matchesSearch = sub.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status) => {
    const statusConfig = {
      verified: { color: 'bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white', icon: FaCheckCircle, label: 'Vérifié' },
      pending: { color: 'bg-gradient-to-r from-[#DAA520] to-[#FFD700] text-white', icon: FaClock, label: 'En attente' },
      unsubscribed: { color: 'bg-gradient-to-r from-[#DC143C] to-[#FF6347] text-white', icon: FaTimesCircle, label: 'Désinscrit' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${config.color} shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105`}>
        <Icon className="w-3 h-3 mr-1.5" />
        {config.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Gestion de la Newsletter</h1>
            <p className="text-gray-600">Gérez vos abonnés et créez des campagnes email</p>
          </div>
          
          <button
            onClick={() => setShowCampaignCreator(!showCampaignCreator)}
            className="flex items-center gap-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white px-6 py-3 rounded-lg hover:from-[#A0522D] hover:to-[#CD853F] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            {showCampaignCreator ? (
              <>
                <FaTimes className="w-4 h-4" />
                Fermer
              </>
            ) : (
              <>
                <FaPlus className="w-4 h-4" />
                Nouvelle campagne
              </>
            )}
          </button>
        </div>
      </div>

      {/* Créateur de campagne */}
      {showCampaignCreator && (
        <div className="mb-8">
          <CampaignCreator onCampaignSent={handleCampaignSent} />
        </div>
      )}

      {/* Statistiques */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#8B4513] hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white">
                <FaUsers className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-[#8B4513]">{stats.total}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#228B22] hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white">
                <FaCheckCircle className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Vérifiés</p>
                <p className="text-2xl font-bold text-[#228B22]">{stats.verified}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#DAA520] hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-gradient-to-r from-[#DAA520] to-[#FFD700] text-white">
                <FaClock className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-[#DAA520]">{stats.pending}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#DC143C] hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-gradient-to-r from-[#DC143C] to-[#FF6347] text-white">
                <FaTimesCircle className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Désinscrits</p>
                <p className="text-2xl font-bold text-[#DC143C]">{stats.unsubscribed}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-[#9932CC] hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-gradient-to-r from-[#9932CC] to-[#BA55D3] text-white">
                <FaEnvelope className="w-6 h-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Actifs</p>
                <p className="text-2xl font-bold text-[#9932CC]">{stats.active}</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Contrôles */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Rechercher par email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 hover:border-[#D2691E]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#8B4513] focus:border-[#8B4513] transition-all duration-200 hover:border-[#D2691E]"
            >
                <option value="all">Tous les statuts</option>
                <option value="verified">Vérifiés</option>
                <option value="pending">En attente</option>
                <option value="unsubscribed">Désinscrits</option>
            </select>
            </div>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-gradient-to-r from-[#228B22] to-[#32CD32] text-white px-4 py-2 rounded-lg hover:from-[#006400] hover:to-[#228B22] transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
            >
              <FaDownload className="w-4 h-4" />
              Exporter CSV
            </button>
        </div>
      </div>

        {/* Liste des abonnés */}
          <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date d'inscription
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Source
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
              {filteredSubscribers.map((subscriber, index) => (
                <motion.tr
                  key={subscriber._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{subscriber.email}</div>
                    {subscriber.tags && subscriber.tags.length > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        {subscriber.tags.join(', ')}
                      </div>
                    )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(subscriber.status)}
                    </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {subscriber.subscribedAt ? new Date(subscriber.subscribedAt).toLocaleDateString('fr-FR') : 'N/A'}
                    </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <span className="capitalize">{subscriber.source}</span>
                    </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleDeleteSubscriber(subscriber.email)}
                      className="text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                      title="Supprimer l'abonné"
                    >
                      <FaTrash className="w-4 h-4" />
                    </button>
                    </td>
                </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Page {currentPage} sur {totalPages}
        </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-[#8B4513] hover:text-[#8B4513] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                >
                  Précédent
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-[#8B4513] hover:text-[#8B4513] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                >
                  Suivant
                </button>
                </div>
              </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default Newsletter; 