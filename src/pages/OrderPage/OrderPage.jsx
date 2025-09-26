import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchOrdersByUserThunk,
  setFilters,
  setPage,
  clearError,
  clearSuccess,
  changeOrderStatusThunk
} from "../../store/ordersSlice";
import { Search, FileText } from "lucide-react";
import { formatDate } from "../../utils/dateUtils";
import { formatPrice } from "../../utils/priceUtils";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import CancelOrderModal from "../../components/common/CancelOrderModal";

const OrderPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const {
    orders: allOrders,
    pagination,
    filters,
    status: ordersStatus,
    error,
    success
  } = useSelector((state) => state.orders);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [cancelModal, setCancelModal] = useState({ isOpen: false, order: null });

  // Filtrer les commandes localement
  const orders = selectedStatus 
    ? allOrders.filter(order => order.status === selectedStatus)
    : allOrders;

  // Chargement initial des commandes utilisateur
  useEffect(() => {
    if (user && user._id) {
      dispatch(fetchOrdersByUserThunk(user._id));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
    if (success) {
      toast.success(success);
      dispatch(clearSuccess());
      // Fermer la modale après un succès
      if (cancelModal.isOpen) {
        setCancelModal({ isOpen: false, order: null });
      }
    }
  }, [error, success, dispatch, cancelModal.isOpen]);

  // Recherche et filtrage
  const handleSearch = (e) => {
    e.preventDefault();
    // La recherche se fait localement sur les commandes déjà filtrées
    // Pas besoin de recharger depuis le serveur
  };

  // Recherche locale des commandes
  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchQuery === "" || 
      order.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(item => 
        (item.productName || 'Produit inconnu').toLowerCase().includes(searchQuery.toLowerCase())
      );
    
    return matchesSearch;
  });

  const handleStatusChange = (newStatus) => {
    setSelectedStatus(newStatus);
    // Filtrer les commandes localement
    if (newStatus === "") {
      // Si aucun statut sélectionné, recharger toutes les commandes
      if (user && user._id) {
        dispatch(fetchOrdersByUserThunk(user._id));
      }
    } else {
      // Appliquer le filtre local
      dispatch(setFilters({ status: newStatus }));
    }
  };

  const handleCancelOrder = (order) => {
    setCancelModal({ isOpen: true, order });
  };

  const handleConfirmCancel = () => {
    if (cancelModal.order) {
      dispatch(changeOrderStatusThunk({
        orderId: cancelModal.order._id,
        userId: user._id,
        newStatus: "Annulée"
      }));
      setCancelModal({ isOpen: false, order: null });
    }
  };

  const handleCloseCancelModal = () => {
    setCancelModal({ isOpen: false, order: null });
  };

  const renderLoadingState = () => (
    <div className="flex flex-col items-center justify-center h-64">
      <div className="relative">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary/40 animate-ping"></div>
      </div>
      <p className="mt-4 text-gray-600 font-medium">Chargement de vos commandes...</p>
    </div>
  );

  const renderEmptyState = () => {
    if (searchQuery || selectedStatus) {
      return (
        <div className="text-center py-16">
          <div className="relative mx-auto w-24 h-24 mb-6">
            <div className="absolute inset-0 bg-gray-100 rounded-full"></div>
            <FileText className="absolute inset-0 m-auto h-12 w-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun résultat trouvé</h3>
          <p className="text-gray-600 max-w-md mx-auto">
            Aucune commande ne correspond à vos critères de recherche. Essayez de modifier vos filtres.
          </p>
        </div>
      );
    }
    
    return (
      <div className="text-center py-16">
        <div className="relative mx-auto w-24 h-24 mb-6">
          <div className="absolute inset-0 bg-primary/10 rounded-full"></div>
          <FileText className="absolute inset-0 m-auto h-12 w-12 text-primary" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune commande</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Vous n'avez pas encore passé de commande. Commencez vos achats pour voir vos commandes ici !
        </p>
      </div>
    );
  };

  const renderErrorState = () => (
    <div className="text-center py-16">
      <div className="relative mx-auto w-24 h-24 mb-6">
        <div className="absolute inset-0 bg-red-100 rounded-full"></div>
        <div className="absolute inset-0 m-auto text-red-500 text-4xl">⚠️</div>
      </div>
      <h3 className="text-xl font-semibold text-red-600 mb-2">Une erreur est survenue</h3>
      <p className="text-gray-600 max-w-md mx-auto">
        Impossible de charger vos commandes. Veuillez réessayer plus tard ou contacter le support.
      </p>
    </div>
  );

     return (
                           <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">
                                 {/* Formes d'e-commerce en arrière-plan */}
                 <div className="absolute inset-0 overflow-hidden pointer-events-none">
                   {/* Formes géométriques principales */}
                   <div className="absolute top-20 left-10 w-40 h-40 bg-primary/15 rounded-full blur-2xl"></div>
                   <div className="absolute top-40 right-20 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl"></div>
                   <div className="absolute bottom-40 left-20 w-48 h-48 bg-green-500/15 rounded-full blur-2xl"></div>
                   
                   {/* Formes de shopping */}
                   <div className="absolute top-32 right-10 w-24 h-24 bg-yellow-500/20 rounded-full blur-xl"></div>
                   <div className="absolute bottom-20 right-32 w-28 h-28 bg-purple-500/20 rounded-full blur-xl"></div>
                   
                   {/* Formes de cartes */}
                   <div className="absolute top-60 left-1/4 w-36 h-36 bg-primary/12 rounded-2xl rotate-12 blur-xl"></div>
                   <div className="absolute bottom-60 right-1/4 w-40 h-40 bg-blue-500/15 rounded-2xl -rotate-12 blur-xl"></div>
                   
                   {/* Formes de produits */}
                   <div className="absolute top-1/3 left-1/3 w-28 h-28 bg-green-500/18 rounded-lg rotate-45 blur-xl"></div>
                   <div className="absolute bottom-1/3 right-1/3 w-32 h-32 bg-yellow-500/18 rounded-lg -rotate-45 blur-xl"></div>
                   
                   {/* Formes de commandes et livraison */}
                   <div className="absolute top-1/4 right-1/4 w-20 h-20 bg-primary/15 rounded-full blur-lg"></div>
                   <div className="absolute bottom-1/4 left-1/4 w-16 h-16 bg-blue-500/18 rounded-full blur-lg"></div>
                   
                   {/* Formes de paiement */}
                   <div className="absolute top-3/4 left-1/2 w-28 h-28 bg-green-500/15 rounded-2xl rotate-6 blur-xl"></div>
                   <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-purple-500/18 rounded-lg -rotate-6 blur-xl"></div>
                   
                   {/* Formes supplémentaires pour plus de visibilité */}
                   <div className="absolute top-1/2 left-1/6 w-20 h-20 bg-orange-500/20 rounded-full blur-lg"></div>
                   <div className="absolute bottom-1/3 right-1/6 w-16 h-16 bg-pink-500/20 rounded-full blur-lg"></div>
                   <div className="absolute top-1/6 right-1/3 w-24 h-24 bg-indigo-500/15 rounded-2xl rotate-30 blur-xl"></div>
                   
                   {/* Formes avec bordures pour plus de définition */}
                   <div className="absolute top-1/4 left-1/2 w-16 h-16 border-2 border-primary/20 rounded-full blur-md"></div>
                   <div className="absolute bottom-1/6 right-1/4 w-12 h-12 border-2 border-blue-500/25 rounded-lg blur-md"></div>
                   <div className="absolute top-2/3 left-1/6 w-20 h-20 border-2 border-green-500/20 rounded-2xl rotate-45 blur-lg"></div>
                 </div>
                
                <div className="container mx-auto px-4 py-6 relative z-10">
                 {/* En-tête amélioré */}
                 <div className="mb-6">
                   <div className="text-center mb-4">
                                           <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent mb-2">Mes Commandes</h1>
                     <p className="text-gray-600">Suivez l'état de vos commandes en temps réel</p>
                   </div>
                   
                                       {/* Statistiques rapides */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-4">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center">
                    <div className="text-xl font-bold text-primary mb-1">{allOrders.length}</div>
                    <div className="text-xs text-gray-600">Total</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center">
                    <div className="text-xl font-bold text-yellow-600 mb-1">
                      {allOrders.filter(o => o.status === "En attente").length}
                    </div>
                    <div className="text-xs text-gray-600">En attente</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center">
                    <div className="text-xl font-bold text-blue-600 mb-1">
                      {allOrders.filter(o => o.status === "Payée").length}
                    </div>
                    <div className="text-xs text-gray-600">Payées</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center">
                    <div className="text-xl font-bold text-green-600 mb-1">
                      {allOrders.filter(o => o.status === "Livrée").length}
                    </div>
                    <div className="text-xs text-gray-600">Livrées</div>
                  </div>
                </div>
             </div>

                                                                 {/* Contrôles et filtres améliorés */}
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 mb-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                   {/* Recherche */}
                   <div className="flex-1">
                     <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher une commande</label>
                     <form onSubmit={handleSearch} className="relative">
                       <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                       <input
                         type="text"
                         value={searchQuery}
                         onChange={(e) => setSearchQuery(e.target.value)}
                         placeholder="Référence, nom du produit..."
                         className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 text-base"
                       />
                     </form>
                   </div>

                   {/* Filtre de statut */}
                   <div className="flex flex-col">
                     <label className="block text-sm font-medium text-gray-700 mb-2">Filtrer par statut</label>
                     <select
                       value={selectedStatus}
                       onChange={(e) => handleStatusChange(e.target.value)}
                       className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary text-base transition-all duration-200 min-w-[180px]"
                     >
                       <option value="">Tous les statuts</option>
                       <option value="En attente">⏳ En attente</option>
                       <option value="Payée">✅ Payée</option>
                       <option value="Livrée">🎉 Livrée</option>
                       <option value="Annulée">❌ Annulée</option>
                       <option value="Échouée">⚠️ Échouée</option>
                       <option value="Remboursée">💰 Remboursée</option>
                     </select>
                   </div>
                 </div>
               </div>

                                {/* Contenu principal */}
               <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
           {ordersStatus === "loading" ? (
            renderLoadingState()
          ) : error ? (
            renderErrorState()
                     ) : filteredOrders.length === 0 ? (
            renderEmptyState()
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Référence
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Articles
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                                     <tbody className="bg-white divide-y divide-gray-200">
                     {filteredOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
                            {order.reference}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            order.status === "Livrée" ? "bg-green-100 text-green-800" :
                            order.status === "En attente" ? "bg-yellow-100 text-yellow-800" :
                            order.status === "Payée" ? "bg-blue-100 text-blue-800" :
                            order.status === "Annulée" ? "bg-red-100 text-red-800" :
                            order.status === "Échouée" ? "bg-red-100 text-red-800" :
                            order.status === "Remboursée" ? "bg-gray-100 text-gray-800" :
                            "bg-gray-100 text-gray-800"
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="space-y-2">
                            {order.items && order.items.map(item => (
                              <div key={item._id || Math.random()} className="border-l-2 border-gray-200 pl-3">
                                <div className="font-medium text-gray-900 text-sm">
                                  {item.productName || 
                                    (item.product && typeof item.product === 'object' 
                                      ? item.product.name || item.product.title || 'Produit inconnu'
                                      : 'Produit inconnu'
                                    )
                                  }
                                </div>
                                <div className="text-xs text-gray-500">
                                  Qty: {item.quantity} | Prix: {formatPrice(item.unitPrice)}
                                  {item.totalPrice && (
                                    <span className="ml-2 font-medium text-gray-700">
                                      | Total: {formatPrice(item.totalPrice)}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                            {/* Résumé de la commande */}
                            <div className="pt-2 border-t border-gray-200 mt-2">
                              <div className="font-semibold text-gray-900 text-sm">
                                Total: {formatPrice(order.totalAmount)}
                              </div>
                              {order.shippingCost > 0 && (
                                <div className="text-xs text-gray-600">
                                  Livraison: {formatPrice(order.shippingCost)}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                                                 <td className="px-4 py-3 whitespace-nowrap">
                           <div className="flex gap-2">
                             <button 
                               onClick={() => navigate(`/commande/${order._id}`)}
                               className="px-3 py-1 bg-primary text-white text-xs rounded-md hover:bg-primary/90 transition-colors"
                             >
                               Voir
                             </button>
                             
                                                           {/* Bouton d'annulation - seulement si la commande est en attente */}
                              {order.status === "En attente" && (
                                <button
                                  onClick={() => handleCancelOrder(order)}
                                  className="px-3 py-1 bg-red-600 text-white text-xs rounded-md hover:bg-red-700 transition-colors"
                                >
                                  Annuler
                                </button>
                              )}
                           </div>
                         </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination compacte */}
              <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => dispatch(setPage(pagination.currentPage - 1))}
                    disabled={pagination.currentPage === 1}
                    className="relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Précédent
                  </button>
                  <button
                    onClick={() => dispatch(setPage(pagination.currentPage + 1))}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="ml-3 relative inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Suivant
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                                         <p className="text-sm text-gray-700">
                       Affichage de <span className="font-medium">{filteredOrders.length}</span> sur{" "}
                       <span className="font-medium">{allOrders.length}</span> résultats
                     </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => dispatch(setPage(page))}
                          className={`relative inline-flex items-center px-3 py-2 border text-sm font-medium ${
                            page === pagination.currentPage
                              ? "z-10 bg-primary border-primary text-white"
                              : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                          }`}
                        >
                          {page}
                        </button>
                      ))}
                    </nav>
                  </div>
                </div>
              </div>
            </>
          )}
                 </div>
       </div>

       {/* Modale de confirmation d'annulation */}
       <CancelOrderModal
         isOpen={cancelModal.isOpen}
         onClose={handleCloseCancelModal}
         onConfirm={handleConfirmCancel}
         orderReference={cancelModal.order?.reference}
         isLoading={ordersStatus === "loading"}
       />
     </div>
   );
 };

export default OrderPage; 