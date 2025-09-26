import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { 
  fetchOrdersThunk, 
  setFilters, 
  clearFilters, 
  setPage
} from "../../../store/ordersSlice";
import { Search, Package, X, Tag } from "lucide-react";
import { formatDate } from "../../../utils/dateUtils";
import { formatPrice } from "../../../utils/priceUtils";
import { useNavigate } from "react-router-dom";

const Orders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orders = [], pagination = { currentPage: 1, totalPages: 1, totalItems: 0, limit: 10 }, filters = {}, status = "idle", error = null } = useSelector((state) => state.orders || {});
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [statusChangeModal, setStatusChangeModal] = useState({ show: false, order: null, newStatus: null, action: null });



  useEffect(() => {
    // Charger les commandes avec les filtres actuels
    const params = {
      page: pagination.currentPage,
      limit: pagination.limit,
      status: selectedStatus,
      search: searchQuery // Ajouter le paramètre de recherche
    };
    dispatch(fetchOrdersThunk(params));
  }, [dispatch, pagination.currentPage, pagination.limit, selectedStatus, searchQuery]); // Ajouter searchQuery aux dépendances

  const handleSearch = (e) => {
    e.preventDefault();
    // Réinitialiser à la première page lors d'une nouvelle recherche
    dispatch(setPage(1));
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  // Les commandes sont déjà filtrées côté serveur, pas besoin de filtrer à nouveau
  const displayOrders = orders;


  const handleViewOrder = (order) => {
    navigate(`/admin/orders/${order._id}`);
  };



  const handleStatusChange = (order, newStatus, action) => {
    setStatusChangeModal({
      show: true,
      order,
      newStatus,
      action
    });
  };

  const handleConfirmStatusChange = () => {
    // Ici vous pouvez implémenter la logique de changement de statut
    // Par exemple, appeler une API pour mettre à jour le statut
    console.log(`Changement de statut pour la commande ${statusChangeModal.order.reference} vers ${statusChangeModal.newStatus}`);
    
    // Fermer le modal
    setStatusChangeModal({ show: false, order: null, newStatus: null, action: null });
  };

  const handleCloseStatusModal = () => {
    setStatusChangeModal({ show: false, order: null, newStatus: null, action: null });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "En attente":
        return "bg-yellow-100 text-yellow-800";
      case "Payée":
        return "bg-blue-100 text-blue-800";
      case "Livrée":
        return "bg-green-100 text-green-800";
      case "Annulée":
        return "bg-red-100 text-red-800";
      case "Échouée":
        return "bg-red-100 text-red-800";
      case "Remboursée":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "En attente":
        return "En attente";
      case "Payée":
        return "Payée";
      case "Livrée":
        return "Livrée";
      case "Annulée":
        return "Annulée";
      case "Échouée":
        return "Échouée";
      case "Remboursée":
        return "Remboursée";
      default:
        return status;
    }
  };

  const renderLoadingState = () => (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );

  const renderEmptyState = () => (
    <div className="text-center py-12">
      <Package className="mx-auto h-12 w-12 text-gray-400" />
      <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune commande</h3>
      <p className="mt-1 text-sm text-gray-500">Aucune commande n'a été trouvée.</p>
    </div>
  );

  const handleExportCSV = () => {
         // Créer les en-têtes CSV
     const headers = [
       "Référence",
       "Client",
       "Email",
       "Téléphone",
       "Statut",
       "Date de création",
       "Articles",
       "Montant total",
       "Frais de livraison",
       "Méthode de paiement"
     ];

     // Convertir les données des commandes en lignes CSV
     const rows = orders.map(order => [
       order.reference,
       order.client?.first_name && order.client?.last_name 
         ? `${order.client.first_name} ${order.client.last_name}`
         : order.client?.first_name || order.client?.last_name || 'Client inconnu',
       order.client?.email || 'Email non renseigné',
       order.client?.phone || 'Téléphone non renseigné',
       getStatusText(order.status),
       formatDate(order.createdAt),
       order.items?.map(item => item.productName || 'Produit inconnu').join('; ') || '',
       formatPrice(order.totalAmount || order.price),
       formatPrice(order.shippingCost || 0),
       order.paymentMethod || 'Non spécifié'
     ]);

    // Créer le contenu CSV
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    // Créer le blob et le lien de téléchargement
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `commandes_${formatDate(new Date())}.csv`);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container mx-auto px-4 py-8">
                     <div className="mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Commandes
          </h1>
        </div>

       {/* Statistiques administratives */}
       <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
         <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
           <div className="text-2xl font-bold text-gray-900 mb-1">{orders.length}</div>
           <div className="text-sm text-gray-600">Total</div>
         </div>
         <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
           <div className="text-2xl font-bold text-yellow-600 mb-1">
             {orders.filter(o => o.status === "En attente").length}
           </div>
           <div className="text-sm text-gray-600">En attente</div>
         </div>
         <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
           <div className="text-2xl font-bold text-blue-600 mb-1">
             {orders.filter(o => o.status === "Payée").length}
           </div>
           <div className="text-sm text-gray-600">Payées</div>
         </div>
         <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
           <div className="text-2xl font-bold text-green-600 mb-1">
             {orders.filter(o => o.status === "Livrée").length}
           </div>
           <div className="text-sm text-gray-600">Livrées</div>
         </div>
         <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 text-center">
           <div className="text-2xl font-bold text-red-600 mb-1">
             {orders.filter(o => o.status === "Annulée").length}
           </div>
           <div className="text-sm text-gray-600">Annulées</div>
         </div>
       </div>

      {/* Filtre de statut */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">Rechercher une commande</label>
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Référence, email ou téléphone du client..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 text-base"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </form>
          </div>

          <div className="flex flex-col">
            <label className="block text-sm font-medium text-gray-700 mb-2">Filtrer par statut</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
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



      {/* Tableau des commandes */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {status === "loading" ? (
          renderLoadingState()
        ) : displayOrders.length === 0 ? (
          renderEmptyState()
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                                 <thead className="bg-gray-50">
                   <tr>
                                           <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Référence
                      </th>
                      <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Client
                      </th>
                      <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Articles & Total
                      </th>
                      <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                   </tr>
                 </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                                     {displayOrders.map((order) => (
                     <tr key={order._id} className="hover:bg-gray-50">
                                               <td className="px-6 py-2 whitespace-nowrap">
                          <span className="text-sm font-medium text-gray-900 bg-gray-100 px-2 py-1 rounded">
                            {order.reference}
                          </span>
                        </td>
                                               <td className="px-6 py-2">
                          <div className="text-sm space-y-1">
                            <div className="font-medium text-gray-900">
                              {order.client?.first_name && order.client?.last_name 
                                ? `${order.client.first_name} ${order.client.last_name}`
                                : order.client?.first_name || order.client?.last_name || 'Client inconnu'
                              }
                            </div>
                            <div className="text-gray-500 text-xs">
                              {order.client?.email || 'Email non renseigné'}
                            </div>
                            {order.client?.phone && (
                              <div className="text-gray-500 text-xs">
                                {order.client.phone}
                              </div>
                            )}
                          </div>
                        </td>
                                               <td className="px-6 py-2 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </td>
                                               <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(order.createdAt)}
                        </td>
                                                                     <td className="px-6 py-2">
                          <div className="space-y-1">
                            {/* Nombre d'articles */}
                            <div className="text-sm font-medium text-gray-900">
                              {order.items?.length || 0} article(s)
                            </div>
                            
                            {/* Total avec livraison inclus et icône code promo */}
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-primary">
                                {formatPrice((order.totalAmount || order.price) + (order.shippingCost || 0))}
                              </span>
                              {order.couponCode && (
                                <div className="relative group">
                                  <Tag className="w-4 h-4 text-green-600 cursor-help" />
                                  {/* Infobulle personnalisée */}
                                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                                    <div className="text-center">
                                      <div className="font-medium">Code promo appliqué</div>
                                      <div className="text-green-300">{order.couponCode}</div>
                                      <div className="text-gray-300 text-xs mt-1">Réduction active</div>
                                    </div>
                                    {/* Flèche de l'infobulle */}
                                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {/* Indication que la livraison est incluse */}
                            {order.shippingCost > 0 && (
                              <div className="text-xs text-gray-500">
                                livraison incluse
                              </div>
                            )}
                          </div>
                        </td>
                                                                     <td className="px-6 py-2 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <button 
                              onClick={() => handleViewOrder(order)}
                              className="px-3 py-1 bg-primary text-white text-xs font-medium rounded-lg hover:bg-primary/90 transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-105"
                            >
                              Voir détails
                            </button>
                            
                            {/* Boutons d'action rapide selon le statut */}
                            {order.status === "En attente" && (
                              <button 
                                onClick={() => handleStatusChange(order, "Payée", "marquer comme payée")}
                                className="px-3 py-1 bg-green-600 text-white text-xs font-medium rounded-md hover:bg-green-700 transition-all duration-200"
                                title="Marquer comme payée"
                              >
                                Payée
                              </button>
                            )}
                            
                            {order.status === "Payée" && (
                              <button 
                                onClick={() => handleStatusChange(order, "Livrée", "marquer comme livrée")}
                                className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-all duration-200"
                                title="Marquer comme livrée"
                              >
                                Livrée
                              </button>
                              )}
                            
                            {order.status === "En attente" && (
                              <button 
                                onClick={() => handleStatusChange(order, "Annulée", "annuler")}
                                className="px-3 py-1 bg-red-600 text-white text-xs font-medium rounded-md hover:bg-red-700 transition-all duration-200"
                                title="Annuler la commande"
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

            {/* Pagination */}
            <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => dispatch(setPage(pagination.currentPage - 1))}
                  disabled={pagination.currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Précédent
                </button>
                <button
                  onClick={() => dispatch(setPage(pagination.currentPage + 1))}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                >
                  Suivant
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Affichage de <span className="font-medium">{displayOrders.length}</span> sur{" "}
                    <span className="font-medium">{pagination.totalItems}</span> résultats
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    {/* Fonction pour générer les numéros de page intelligemment */}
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
                      
                      // Toujours afficher la dernière page (sauf si c'est la page 1)
                      if (totalPages > 1) {
                        pages.push(totalPages);
                      }
                      
                      return pages.map((page, index) => (
                        page === '...' ? (
                          <span
                            key={`ellipsis-${index}`}
                            className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700"
                          >
                            ...
                          </span>
                        ) : (
                          <button
                            key={page}
                            onClick={() => dispatch(setPage(page))}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === currentPage
                                ? "z-10 bg-primary border-primary text-white"
                                : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                            }`}
                          >
                            {page}
                          </button>
                        )
                      ));
                    })()}
                  </nav>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

             {/* Modal de confirmation de changement de statut */}
       {statusChangeModal.show && (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
           <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
             <div className="flex items-center mb-4">
               <div className="flex-shrink-0">
                 <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
                   <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.713-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                   </svg>
                 </div>
               </div>
               <div className="ml-3">
                 <h3 className="text-lg font-medium text-gray-900">
                   Confirmer le changement de statut
                 </h3>
               </div>
             </div>
             
             <div className="mb-6">
               <p className="text-sm text-gray-500">
                 Êtes-vous sûr de vouloir {statusChangeModal.action} la commande{" "}
                 <span className="font-medium text-gray-900">{statusChangeModal.order?.reference}</span> ?
               </p>
               <p className="text-sm text-gray-500 mt-2">
                 Le statut passera de{" "}
                 <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(statusChangeModal.order?.status)}`}>
                   {getStatusText(statusChangeModal.order?.status)}
                 </span>{" "}
                 à{" "}
                 <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(statusChangeModal.newStatus)}`}>
                   {getStatusText(statusChangeModal.newStatus)}
                 </span>
               </p>
             </div>
             
             <div className="flex justify-end space-x-3">
               <button
                 onClick={handleCloseStatusModal}
                 className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
               >
                 Annuler
               </button>
               <button
                 onClick={handleConfirmStatusChange}
                 className="px-4 py-2 text-sm font-medium text-white bg-primary border border-transparent rounded-md hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
               >
                 Confirmer
               </button>
             </div>
           </div>
         </div>
       )}
     </div>
   );
 };

export default Orders;

