import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Download, 
  Edit,
  Archive,
  CreditCard,
  Wallet,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Eye,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { adminPaymentService } from '../../../services/adminPaymentService';
import { toast } from 'react-toastify';

const Payments = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // État de pagination
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    limit: 10
  });
  
  // État de chargement pour la pagination
  const [loadingPage, setLoadingPage] = useState(false);

  // Charger les paiements au montage du composant
  useEffect(() => {
    loadPayments(1, 'all', '');
  }, []);

  // Nettoyer le localStorage lors du démontage du composant
  useEffect(() => {
    return () => {
      // Optionnel : nettoyer le localStorage si nécessaire
      // localStorage.removeItem('archivedPayments');
    };
  }, []);

  // Recharger les données quand la pagination change
  useEffect(() => {
    if (pagination.currentPage > 1) {
      loadPayments(pagination.currentPage, selectedStatus, searchQuery, false);
    }
  }, [pagination.currentPage]);

  // Fonction pour charger les paiements
  const loadPayments = async (page = 1, status = null, search = null, showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      } else {
        setLoadingPage(true);
      }
      setError(null);
      
      const data = await adminPaymentService.getAllPayments(page, pagination.limit, status, search);
      
      
      
      // Mettre à jour la pagination
      if (data.pagination) {
        setPagination(data.pagination);
      }
      
      // S'assurer que les données sont bien formatées
      const formattedData = (data.payments || data || []).map(payment => ({
        ...payment,
        // S'assurer que order est bien traité
        order: payment.order || null,
        // S'assurer que les autres champs sont des chaînes
        reference: payment.reference || '',
        customerName: payment.customerName || '',
        providerReference: payment.providerReference || '',
        status: payment.status || 'pending',
        method: payment.method || 'card',
        amount: payment.amount || 0,
        currency: payment.currency || 'XAF'
      }));
      
      setPayments(formattedData);
    } catch (err) {
      setError('Erreur lors du chargement des paiements');
      console.error('Erreur:', err);
      toast.error('Erreur lors du chargement des paiements');
    } finally {
      if (showLoading) {
        setLoading(false);
      } else {
        setLoadingPage(false);
      }
    }
  };

  // Fonction pour mettre à jour le statut d'un paiement
  const updatePaymentStatus = async (paymentId, newStatus) => {
    try {
      await adminPaymentService.updatePaymentStatus(paymentId, newStatus);
      toast.success('Statut du paiement mis à jour avec succès');
      loadPayments(pagination.currentPage, selectedStatus, searchQuery); // Recharger les données
    } catch (err) {
      toast.error('Erreur lors de la mise à jour du statut');
      console.error('Erreur:', err);
    }
  };

  // Fonction pour ouvrir la modale d'archivage
  const openArchiveModal = (paymentId) => {
    setSelectedPaymentId(paymentId);
    setShowArchiveModal(true);
  };

  // Fonction pour archiver un paiement
  const archivePayment = async () => {
    if (!selectedPaymentId) return;
    
    try {
      await adminPaymentService.archivePayment(selectedPaymentId);
      toast.success('Paiement archivé avec succès');
      setShowArchiveModal(false);
      setSelectedPaymentId(null);
      // Forcer le re-rendu en modifiant un état
      setPayments([...payments]);
    } catch (err) {
      toast.error('Erreur lors de l\'archivage');
      console.error('Erreur:', err);
    }
  };

  // Fonction pour ouvrir la modale de restauration
  const openRestoreModal = (paymentId) => {
    setSelectedPaymentId(paymentId);
    setShowRestoreModal(true);
  };

  // Fonction pour restaurer un paiement archivé
  const restorePayment = async () => {
    if (!selectedPaymentId) return;
    
    try {
      await adminPaymentService.restorePayment(selectedPaymentId);
      toast.success('Paiement restauré avec succès');
      setShowRestoreModal(false);
      setSelectedPaymentId(null);
      // Forcer le re-rendu en modifiant un état
      setPayments([...payments]);
    } catch (err) {
      toast.error('Erreur lors de la restauration');
      console.error('Erreur:', err);
    }
  };

  // Fonction pour vérifier le statut Neero
  const verifyNeeroStatus = async (providerReference) => {
    try {
      const result = await adminPaymentService.verifyNeeroStatus(providerReference);
      toast.success(`Statut vérifié: ${result.status}`);
      loadPayments(pagination.currentPage, selectedStatus, searchQuery); // Recharger les données
    } catch (err) {
      toast.error('Erreur lors de la vérification du statut');
      console.error('Erreur:', err);
    }
  };

  // Fonction pour changer de page
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, currentPage: newPage }));
      // Le useEffect se chargera de recharger les données
    }
  };

  // Fonction pour gérer la recherche
  const handleSearch = (e) => {
    e.preventDefault();
    // Réinitialiser à la première page lors d'une nouvelle recherche
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    loadPayments(1, selectedStatus, searchQuery);
  };

  // Fonction pour gérer le changement de statut
  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setSelectedStatus(newStatus);
    // Réinitialiser à la première page lors du changement de statut
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    loadPayments(1, newStatus, searchQuery);
  };

  // Fonction pour effacer la recherche
  const handleClearSearch = () => {
    setSearchQuery('');
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    loadPayments(1, selectedStatus, '');
  };

  // Fonction pour gérer le clic sur une carte de statut
  const handleStatusCardClick = (status) => {
    setSelectedStatus(status);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    loadPayments(1, status, searchQuery);
  };

                                   // Filtrer les paiements selon la recherche et le statut
     const filteredPayments = payments.filter(payment => {
       const orderId = payment.order?._id || payment.order?.reference || payment.order || '';
       const orderIdStr = typeof orderId === 'string' ? orderId : orderId.toString();
       
       // Récupérer la liste des paiements archivés depuis le localStorage
       const archivedPayments = JSON.parse(localStorage.getItem('archivedPayments') || '[]');
       const isArchived = archivedPayments.includes(payment._id);
       
       const matchesSearch = 
         payment.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         orderIdStr.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.providerReference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         // Recherche dans les informations de la commande
         payment.order?.reference?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.order?.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         // Recherche dans les informations du client
         payment.user?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.user?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.user?.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.user?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
         payment.user?.phone?.toLowerCase().includes(searchQuery.toLowerCase());
       
               // Filtre de statut : si "archived" est sélectionné, afficher uniquement les archivés
        if (selectedStatus === 'archived') {
          return matchesSearch && isArchived;
        }
        
        // Si "all" est sélectionné, afficher TOUS les paiements (archivés et non archivés)
        if (selectedStatus === 'all') {
          return matchesSearch;
        }
        
        // Pour les autres statuts spécifiques, exclure les archivés
        const matchesStatus = payment.status === selectedStatus;
        return matchesSearch && matchesStatus && !isArchived;
     });

  // Options de statut basées sur les données réelles
  const statusOptions = [
    { value: "all", label: "Tous" },
    { value: "pending", label: "En attente" },
    { value: "success", label: "Réussi" },
    { value: "failed", label: "Échoué" },
    { value: "cancelled", label: "Annulé" },
    { value: "expired", label: "Expiré" },
    { value: "archived", label: "Archivé" }
  ];

  // Fonction pour obtenir la couleur du statut
  const getStatusColor = (status) => {
    switch (status) {
      case "success":
        return "bg-green-100 text-green-600";
      case "pending":
        return "bg-yellow-100 text-yellow-600";
      case "failed":
        return "bg-red-100 text-red-600";
      case "cancelled":
        return "bg-gray-100 text-gray-600";
      case "expired":
        return "bg-orange-100 text-orange-600";
      case "archived":
        return "bg-orange-100 text-orange-600";

      default:
        return "bg-gray-100 text-gray-600";
    }
  };

    // Fonction pour obtenir l'icône du statut
  const getStatusIcon = (status) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "failed":
        return <AlertCircle className="w-4 h-4" />;
      case "cancelled":
        return <AlertCircle className="w-4 h-4" />;
      case "expired":
        return <AlertCircle className="w-4 h-4" />;
      case "archived":
        return <Archive className="w-4 h-4" />;

      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  // Fonction pour obtenir l'icône de la méthode de paiement
  const getMethodIcon = (method) => {
    switch (method) {
      case "card":
        return <CreditCard className="w-5 h-5" />;
      case "mobile_money":
        return <Wallet className="w-5 h-5" />;
      case "bank_transfer":
        return <CreditCard className="w-5 h-5" />;
      default:
        return <CreditCard className="w-5 h-5" />;
    }
  };

  // Fonction pour formater le montant
  const formatAmount = (amount) => {
    if (!amount) return "0 XAF";
    return new Intl.NumberFormat('fr-FR').format(amount) + " XAF";
  };

  // Fonction pour formater la date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  // Fonction pour obtenir le libellé de la méthode de paiement
  const getMethodLabel = (method) => {
    switch (method) {
      case "card":
        return "Carte bancaire";
      case "mobile_money":
        return "Mobile Money";
      case "bank_transfer":
        return "Virement bancaire";
      default:
        return method;
    }
  };

  // Fonction pour obtenir le libellé du statut
  const getStatusLabel = (status) => {
    switch (status) {
      case "success":
        return "Réussi";
      case "pending":
        return "En attente";
      case "failed":
        return "Échoué";
      case "cancelled":
        return "Annulé";
      case "expired":
        return "Expiré";
      case "archived":
        return "Archivé";

      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary mb-4" />
          <p className="text-gray-600">Chargement des paiements...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur de chargement</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => loadPayments(pagination.currentPage, selectedStatus, searchQuery)}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
              <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Paiements</h1>
       </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <form onSubmit={handleSearch}>
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher un paiement..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
            </div>
            </form>
          </div>
          <div className="flex gap-2">
            

                         <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2">
               <Download className="w-4 h-4" />
               Exporter
             </button>
          </div>
        </div>
      </div>

                          {/* Indicateur de filtre actif */}
             {selectedStatus !== 'all' && (
               <div className="col-span-full mb-2">
                 <div className="flex items-center gap-2 text-sm text-gray-600">
                   <span>Filtre actif :</span>
                   <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                     selectedStatus === 'success' ? 'bg-green-100 text-green-700' :
                     selectedStatus === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                     selectedStatus === 'failed' ? 'bg-red-100 text-red-700' :
                     selectedStatus === 'archived' ? 'bg-orange-100 text-orange-700' :
                     'bg-gray-100 text-gray-700'
                   }`}>
                     {selectedStatus === 'success' ? 'Réussis' :
                      selectedStatus === 'pending' ? 'En attente' :
                      selectedStatus === 'failed' ? 'Échoués' :
                      selectedStatus === 'archived' ? 'Archivés' :
                      selectedStatus}
                   </span>
                   <button
                     onClick={() => handleStatusCardClick('all')}
                     className="text-blue-600 hover:text-blue-800 underline text-xs"
                   >
                     Voir tous
                   </button>
                 </div>
               </div>
             )}

             {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                   <div 
            className={`bg-white p-4 rounded-xl shadow-sm cursor-pointer transition-all hover:shadow-md ${
              selectedStatus === 'all' ? 'ring-2 ring-blue-500 bg-blue-50' : ''
            }`}
            onClick={() => handleStatusCardClick('all')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Paiements</p>
                <p className="text-2xl font-bold text-gray-900">{pagination.totalItems}</p>
              </div>
              <CreditCard className="w-8 h-8 text-blue-500" />
            </div>
          </div>
                   <div 
            className={`bg-white p-4 rounded-xl shadow-sm cursor-pointer transition-all hover:shadow-md ${
              selectedStatus === 'success' ? 'ring-2 ring-green-500 bg-green-50' : ''
            }`}
            onClick={() => handleStatusCardClick('success')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Réussis</p>
                <p className="text-2xl font-bold text-green-600">
                  {payments.filter(p => p.status === 'success').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>
                   <div 
            className={`bg-white p-4 rounded-xl shadow-sm cursor-pointer transition-all hover:shadow-md ${
              selectedStatus === 'pending' ? 'ring-2 ring-yellow-500 bg-yellow-50' : ''
            }`}
            onClick={() => handleStatusCardClick('pending')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {payments.filter(p => p.status === 'pending').length}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
                   <div 
            className={`bg-white p-4 rounded-xl shadow-sm cursor-pointer transition-all hover:shadow-md ${
              selectedStatus === 'failed' ? 'ring-2 ring-red-500 bg-red-50' : ''
            }`}
            onClick={() => handleStatusCardClick('failed')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Échoués</p>
                <p className="text-2xl font-bold text-red-600">
                  {payments.filter(p => p.status === 'failed').length}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>
                   <div 
            className={`bg-white p-4 rounded-xl shadow-sm cursor-pointer transition-all hover:shadow-md ${
              selectedStatus === 'archived' ? 'ring-2 ring-orange-500 bg-orange-50' : ''
            }`}
            onClick={() => handleStatusCardClick('archived')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Archivés</p>
                <p className="text-2xl font-bold text-orange-600">
                  {(() => {
                    const archivedPayments = JSON.parse(localStorage.getItem('archivedPayments') || '[]');
                    return archivedPayments.length;
                  })()}
                </p>
              </div>
              <Archive className="w-8 h-8 text-orange-500" />
            </div>
          </div>
      </div>

      {/* Liste des paiements */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Référence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Client/Commande
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Méthode
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                    Aucun paiement trouvé
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                       <div className="flex items-center gap-2">
                         <span>{String(payment.reference || '')}</span>
                         {(() => {
                           const archivedPayments = JSON.parse(localStorage.getItem('archivedPayments') || '[]');
                           const isArchived = archivedPayments.includes(payment._id);
                           return isArchived ? (
                             <span className="px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded-full">
                               Archivé
                             </span>
                           ) : null;
                         })()}
                       </div>
                       {payment.providerReference && (
                         <div className="text-xs text-gray-500">
                           Ref: {String(payment.providerReference)}
                         </div>
                       )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                       <div className="text-sm text-gray-900">
                         {payment.user?.first_name && payment.user?.last_name 
                           ? `${payment.user.first_name} ${payment.user.last_name}`
                           : payment.customerName || 'N/A'
                         }
                       </div>
                       <div className="text-sm text-gray-500">
                         Commande: {payment.order?.reference || 'N/A'}
                       </div>
                       <div className="text-xs text-gray-400">
                         Code: {payment.order?.code || 'N/A'}
                       </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatAmount(payment.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {getMethodIcon(payment.method)}
                        <span className="text-sm text-gray-900">
                          {getMethodLabel(payment.method)}
                        </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(payment.status)}`}>
                      {getStatusIcon(payment.status)}
                        {getStatusLabel(payment.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(payment.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                                                 <button 
                           onClick={() => navigate(`/admin/payments/${payment._id}`)}
                           className="p-1 hover:bg-gray-100 rounded-full"
                           title="Voir les détails"
                         >
                           <Eye className="w-4 h-4" />
                         </button>
                        
                        {payment.providerReference && (
                          <button 
                            onClick={() => verifyNeeroStatus(payment.providerReference)}
                            className="p-1 hover:bg-gray-100 rounded-full"
                            title="Vérifier le statut Neero"
                          >
                            <RefreshCw className="w-4 h-4 text-blue-600" />
                          </button>
                        )}
                                                 {(() => {
                           const archivedPayments = JSON.parse(localStorage.getItem('archivedPayments') || '[]');
                           const isArchived = archivedPayments.includes(payment._id);
                           return isArchived ? (
                             <button 
                               onClick={() => openRestoreModal(payment._id)}
                               className="p-1 hover:bg-gray-100 rounded-full"
                               title="Restaurer"
                             >
                               <RefreshCw className="w-4 h-4 text-green-600" />
                      </button>
                           ) : (
                             <button 
                               onClick={() => openArchiveModal(payment._id)}
                               className="p-1 hover:bg-gray-100 rounded-full"
                               title="Archiver"
                             >
                               <Archive className="w-4 h-4 text-orange-600" />
                      </button>
                           );
                         })()}
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 rounded-xl shadow-sm">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1 || loadingPage}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingPage ? 'Chargement...' : 'Précédent'}
            </button>
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages || loadingPage}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingPage ? 'Chargement...' : 'Suivant'}
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Affichage de <span className="font-medium">{payments.length}</span> sur{" "}
                <span className="font-medium">{pagination.totalItems}</span> résultats
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                {/* Bouton première page */}
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={pagination.currentPage === 1 || loadingPage}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Première</span>
                  {loadingPage ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <ChevronLeft className="h-5 w-5" />
                      <ChevronLeft className="h-5 w-5 -ml-1" />
                    </>
                  )}
                </button>
                
                {/* Bouton précédent */}
                <button
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={pagination.currentPage === 1 || loadingPage}
                  className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Précédent</span>
                  {loadingPage ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <ChevronLeft className="h-5 w-5" />
                  )}
                </button>
                
                {/* Pages numérotées */}
                {(() => {
                  const currentPage = pagination.currentPage;
                  const totalPages = pagination.totalPages;
                  const pages = [];
                  
                  // Toujours afficher la première page
                  pages.push(1);
                  
                  // Calculer la plage de pages autour de la page courante
                  let startPage = Math.max(2, currentPage - 2);
                  let endPage = Math.min(totalPages - 1, currentPage + 2);
                  
                  // Ajuster si on est près du début
                  if (currentPage <= 4) {
                    endPage = Math.min(totalPages - 1, 5);
                  }
                  
                  // Ajuster si on est près de la fin
                  if (currentPage >= totalPages - 3) {
                    startPage = Math.max(2, totalPages - 4);
                  }
                  
                  // Ajouter les points de suspension au début si nécessaire
                  if (startPage > 2) {
                    pages.push('...');
                  }
                  
                  // Ajouter les pages de la plage
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(i);
                  }
                  
                  // Ajouter les points de suspension à la fin si nécessaire
                  if (endPage < totalPages - 1) {
                    pages.push('...');
                  }
                  
                  // Toujours afficher la dernière page
                  if (totalPages > 1) {
                    pages.push(totalPages);
                  }
                  
                  return pages.map((page, index) => {
                    if (page === '...') {
                      return (
                        <span key={`ellipsis-${index}`} className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                          ...
                        </span>
                      );
                    }
                    
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        disabled={loadingPage}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          page === pagination.currentPage
                            ? 'z-10 bg-primary border-primary text-white'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {page}
                      </button>
                    );
                  });
                })()}
                
                {/* Bouton suivant */}
                <button
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={pagination.currentPage === pagination.totalPages || loadingPage}
                  className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Suivant</span>
                  {loadingPage ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <ChevronRight className="h-5 w-5" />
                  )}
                </button>
                
                {/* Bouton dernière page */}
                <button
                  onClick={() => handlePageChange(pagination.totalPages)}
                  disabled={pagination.currentPage === pagination.totalPages || loadingPage}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Dernière</span>
                  {loadingPage ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <ChevronRight className="h-5 w-5" />
                      <ChevronRight className="h-5 w-5 -ml-1" />
                    </>
                  )}
                </button>
              </nav>
            </div>
          </div>
        </div>
             )}

       {/* Modale de confirmation d'archivage */}
       {showArchiveModal && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
             <div className="flex items-center gap-3 mb-4">
               <Archive className="w-8 h-8 text-orange-600" />
               <h3 className="text-lg font-semibold text-gray-900">Confirmer l'archivage</h3>
             </div>
             <p className="text-gray-600 mb-6">
               Êtes-vous sûr de vouloir archiver ce paiement ? L'archivage masquera le paiement de la liste principale mais le conservera dans l'historique.
             </p>
             <div className="flex gap-3 justify-end">
               <button
                 onClick={() => {
                   setShowArchiveModal(false);
                   setSelectedPaymentId(null);
                 }}
                 className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
               >
                 Annuler
               </button>
               <button
                 onClick={archivePayment}
                 className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
               >
                 Archiver
               </button>
             </div>
           </div>
         </div>
       )}

       {/* Modale de confirmation de restauration */}
       {showRestoreModal && (
         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
           <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
             <div className="flex items-center gap-3 mb-4">
               <RefreshCw className="w-8 h-8 text-green-600" />
               <h3 className="text-lg font-semibold text-gray-900">Confirmer la restauration</h3>
             </div>
             <p className="text-gray-600 mb-6">
               Êtes-vous sûr de vouloir restaurer ce paiement ? Il sera à nouveau visible dans la liste principale.
             </p>
             <div className="flex gap-3 justify-end">
               <button
                 onClick={() => {
                   setShowRestoreModal(false);
                   setSelectedPaymentId(null);
                 }}
                 className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
               >
                 Annuler
               </button>
               <button
                 onClick={restorePayment}
                 className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
               >
                 Restaurer
               </button>
             </div>
           </div>
         </div>
       )}


    </div>
  );
};

export default Payments; 