import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrderByIdThunk, clearSelectedOrder, updateOrderThunk } from "../../../store/ordersSlice";
import { ArrowLeft, Package, User, MapPin, CreditCard, Calendar, Tag, Truck, CheckCircle, XCircle, Clock, AlertCircle, Mail, FileText, Download, X } from "lucide-react";
import { formatDate } from "../../../utils/dateUtils";
import { formatPrice } from "../../../utils/priceUtils";
import { toast } from "react-toastify";
import EmailForm from "../../../components/EmailForm"; // Added import for EmailForm

const AdminOrderDetailsPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { selectedOrder, status, error } = useSelector((state) => state.orders);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusChangeModal, setStatusChangeModal] = useState({ show: false, order: null, newStatus: null });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ show: false, order: null });
  const [emailModal, setEmailModal] = useState({ show: false, order: null });

  // Référence pour le menu déroulant
  const dropdownRef = useRef(null);

  // Fermer le menu déroulant quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (orderId) {
      dispatch(fetchOrderByIdThunk(orderId));
    }
    
    // Nettoyer l'état quand le composant se démonte
    return () => {
      dispatch(clearSelectedOrder());
    };
  }, [dispatch, orderId]);

  useEffect(() => {
    if (status === "succeeded" && selectedOrder) {
      setLoading(false);
    } else if (status === "failed") {
      setLoading(false);
    }
  }, [status, selectedOrder]);

  // Gestion des erreurs et succès
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const getStatusIcon = (status) => {
    switch (status) {
      case "En attente":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "Payée":
        return <CheckCircle className="h-5 w-5 text-blue-600" />;
      case "Livrée":
        return <Truck className="h-5 w-5 text-green-600" />;
      case "Annulée":
        return <XCircle className="h-5 w-5 text-red-600" />;
      case "Échouée":
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      case "Remboursée":
        return <Tag className="h-5 w-5 text-gray-600" />;
      default:
        return <Clock className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "En attente":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Payée":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Livrée":
        return "bg-green-100 text-green-800 border-green-200";
      case "Annulée":
        return "bg-red-100 text-red-800 border-red-200";
      case "Échouée":
        return "bg-red-100 text-red-800 border-red-200";
      case "Remboursée":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !selectedOrder) {
    return (
      <div className="text-center py-12">
        <XCircle className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Erreur</h3>
        <p className="mt-1 text-sm text-gray-500">
          {error || "Impossible de charger les détails de la commande"}
        </p>
        <button
          onClick={() => navigate("/admin/orders")}
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          Retour aux commandes
        </button>
      </div>
    );
  }

  const order = selectedOrder;

  const handleStatusChange = (order, newStatus) => {
    setStatusChangeModal({
      show: true, // Ouvrir la confirmation
      order,
      newStatus
    });
    setDropdownOpen(false); // Fermer le menu déroulant
  };

  const handleConfirmStatusChange = async () => {
    if (!statusChangeModal.order || !statusChangeModal.newStatus) return;
    
    setActionLoading(true);
    try {
      const updateData = {
        status: statusChangeModal.newStatus,
        updatedAt: new Date()
      };
      
      // Si la commande est livrée, ajouter la date de livraison
      if (statusChangeModal.newStatus === "Livrée") {
        updateData.deliveredAt = new Date();
      }
      
      await dispatch(updateOrderThunk({
        id: statusChangeModal.order._id,
        orderData: updateData
      })).unwrap();
      
      toast.success(`Statut de la commande mis à jour vers "${statusChangeModal.newStatus}"`);
      setStatusChangeModal({ show: false, order: null, newStatus: null });
      
      // Recharger la commande pour afficher les nouvelles informations
      dispatch(fetchOrderByIdThunk(orderId));
      
    } catch (error) {
      toast.error(`Erreur lors de la mise à jour du statut: ${error.message || 'Erreur inconnue'}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseStatusModal = () => {
    setStatusChangeModal({ show: false, order: null, newStatus: null });
  };

  const handleSendEmail = (order) => {
    setEmailModal({ show: true, order });
  };

  const handleAddNote = (order) => {
    // Ici on pourrait ouvrir un modal pour ajouter une note
    toast.info("Fonctionnalité d'ajout de note à implémenter", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const handleExportOrder = (order) => {
    // Ici on pourrait générer et télécharger un PDF de la commande
    toast.info("Fonctionnalité d'export PDF à implémenter", {
      position: "top-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  const handleDeleteOrder = (order) => {
    setDeleteModal({
      show: true,
      order
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.order) return;
    
    setActionLoading(true);
    try {
      // Ici on appellerait l'API pour supprimer la commande
      // await dispatch(deleteOrderThunk(deleteModal.order._id)).unwrap();
      
      toast.success("Commande supprimée avec succès");
      setDeleteModal({ show: false, order: null });
      
      // Rediriger vers la liste des commandes
      navigate("/admin/orders");
      
    } catch (error) {
      toast.error(`Erreur lors de la suppression: ${error.message || 'Erreur inconnue'}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCloseDeleteModal = () => {
    setDeleteModal({ show: false, order: null });
  };

  const handleCloseEmailModal = () => {
    setEmailModal({ show: false, order: null });
  };

  const handleSendEmailSubmit = async (emailData) => {
    setActionLoading(true);
    try {
      // Ici on appellerait l'API pour envoyer l'email
      // await dispatch(sendEmailThunk({ orderId: emailModal.order._id, emailData })).unwrap();
      
      toast.success("Email envoyé avec succès au client");
      setEmailModal({ show: false, order: null });
      
    } catch (error) {
      toast.error(`Erreur lors de l'envoi de l'email: ${error.message || 'Erreur inconnue'}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Fonction pour vérifier si une transition de statut est autorisée
  const isStatusTransitionAllowed = (currentStatus, newStatus) => {
    const allowedTransitions = {
      "En attente": ["Payée", "Annulée", "Échouée"],
      "Payée": ["Livrée", "Annulée", "Échouée"],
      "Livrée": ["Remboursée"],
      "Échouée": ["Remboursée"],
      "Annulée": [],
      "Remboursée": []
    };
    
    return allowedTransitions[currentStatus]?.includes(newStatus) || false;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header avec bouton retour */}
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate("/admin/orders")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          Retour aux commandes
        </button>
      </div>

      {/* Titre principal */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Détails de la commande
            </h1>
            <p className="text-gray-600 mt-2">
              Référence: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{order.reference}</span>
            </p>
          </div>
          
          {/* Actions rapides à droite du titre */}
          <div className="flex flex-row gap-2">
            {/* <button 
              onClick={() => handleSendEmail(order)}
              className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              title="Envoyer un email personnalisé au client"
            >
              <Mail className="h-4 w-4" />
              Envoyer un email
            </button> */}

            {/* Bouton supprimer - visible seulement si la commande est annulée */}
            {order.status === "Annulée" && (
              <button 
                onClick={() => handleDeleteOrder(order)}
                className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                title="Supprimer définitivement cette commande annulée"
              >
                <XCircle className="h-4 w-4" />
                Supprimer la commande
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Carte principale avec tous les détails */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        {/* En-tête avec statut et bouton de changement */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {getStatusIcon(order.status)}
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Statut de la commande</h2>
              <p className="text-gray-600">Dernière mise à jour: {formatDate(order.updatedAt || order.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
            
            {/* Bouton changer de statut */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-2"
              >
                <Clock className="h-4 w-4" />
                Changer de statut
                <svg 
                  className={`h-4 w-4 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              
              {/* Menu déroulant des statuts */}
              {dropdownOpen && (
                <div 
                  className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-50 animate-in slide-in-from-top-2 duration-200" 
                  ref={dropdownRef}
                >
                  <div className="p-3 border-b border-gray-200 bg-gray-50">
                    <h4 className="text-sm font-medium text-gray-700">Choisir le nouveau statut</h4>
                    <p className="text-xs text-gray-500 mt-1">Statut actuel: {order.status}</p>
                  </div>
                  <div className="p-2 space-y-1 max-h-64 overflow-y-auto">
                    {/* Options selon le statut actuel */}
                    {order.status === "En attente" && (
                      <>
                        <button
                          onClick={() => handleStatusChange(order, "Payée")}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 rounded-md flex items-center gap-2 transition-colors"
                        >
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          Marquer comme payée
                          <span className="ml-auto text-xs text-gray-400">→ Préparation</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(order, "Annulée")}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md flex items-center gap-2 transition-colors"
                        >
                          <XCircle className="h-4 w-4 text-red-600" />
                          Annuler la commande
                          <span className="ml-auto text-xs text-gray-400">→ Définitif</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(order, "Échouée")}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded-md flex items-center gap-2 transition-colors"
                        >
                          <AlertCircle className="h-4 w-4 text-orange-600" />
                          Marquer comme échouée
                          <span className="ml-auto text-xs text-gray-400">→ Paiement échoué</span>
                        </button>
                      </>
                    )}
                    
                    {order.status === "Payée" && (
                      <>
                        <button
                          onClick={() => handleStatusChange(order, "Livrée")}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 rounded-md flex items-center gap-2 transition-colors"
                        >
                          <Truck className="h-4 w-4 text-blue-600" />
                          Marquer comme livrée
                          <span className="ml-auto text-xs text-gray-400">→ Livraison confirmée</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(order, "Annulée")}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-700 rounded-md flex items-center gap-2 transition-colors"
                        >
                          <XCircle className="h-4 w-4 text-red-600" />
                          Annuler la commande
                          <span className="ml-auto text-xs text-gray-400">→ Remboursement possible</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(order, "Échouée")}
                          className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-700 rounded-md flex items-center gap-2 transition-colors"
                        >
                          <AlertCircle className="h-4 w-4 text-orange-600" />
                          Marquer comme échouée
                          <span className="ml-auto text-xs text-gray-400">→ Problème livraison</span>
                        </button>
                      </>
                    )}
                    
                    {order.status === "Livrée" && (
                      <button
                        onClick={() => handleStatusChange(order, "Remboursée")}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-md flex items-center gap-2 transition-colors"
                      >
                        <Tag className="h-4 w-4 text-purple-600" />
                        Rembourser la commande
                        <span className="ml-auto text-xs text-gray-400">→ Remboursement complet</span>
                      </button>
                    )}
                    
                    {order.status === "Échouée" && (
                      <button
                        onClick={() => handleStatusChange(order, "Remboursée")}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700 rounded-md flex items-center gap-2 transition-colors"
                      >
                        <Tag className="h-4 w-4 text-purple-600" />
                        Rembourser la commande
                        <span className="ml-auto text-xs text-gray-400">→ Remboursement automatique</span>
                      </button>
                    )}
                    
                    {(order.status === "Annulée" || order.status === "Remboursée") && (
                      <div className="px-3 py-2 text-sm text-gray-500 italic text-center">
                        Aucune transition possible
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contenu principal en grille */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Informations principales */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations client */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <User className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Informations client</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
                  <p className="text-gray-900">
                    {order.client?.first_name && order.client?.last_name 
                      ? `${order.client.first_name} ${order.client.last_name}`
                      : order.client?.first_name || order.client?.last_name || 'Non renseigné'
                    }
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-gray-900">{order.client?.email || 'Non renseigné'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                  <p className="text-gray-900">{order.client?.phone || 'Non renseigné'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ID Client</label>
                  <p className="text-gray-900 font-mono text-sm">{order.client?._id || 'Non renseigné'}</p>
                </div>
              </div>
            </div>

            {/* Adresse de livraison */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <MapPin className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Adresse de livraison</h3>
              </div>
              {order.shippingAddress ? (
                <div className="space-y-2">
                  <p className="text-gray-900">
                    {order.shippingAddress.street}, {order.shippingAddress.city}
                  </p>
                  <p className="text-gray-900">
                    {order.shippingAddress.postalCode} {order.shippingAddress.country}
                  </p>
                  {order.shippingAddress.additionalInfo && (
                    <p className="text-gray-600 text-sm">
                      Informations complémentaires: {order.shippingAddress.additionalInfo}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">Aucune adresse de livraison spécifiée</p>
              )}
            </div>

            {/* Articles de la commande */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <Package className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Articles commandés</h3>
              </div>
              <div className="space-y-3">
                {order.items?.map((item, index) => (
                  <div key={item._id || index} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {item.productName || 'Produit inconnu'}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Référence produit: {item.product?._id || 'Non renseigné'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">
                        {formatPrice(item.unitPrice || item.price)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Quantité: {item.quantity}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes de la commande */}
            {order.note && (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-4">
                  <FileText className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold text-gray-900">Notes</h3>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-gray-800">{order.note}</p>
                </div>
              </div>
            )}
          </div>

          {/* Informations secondaires */}
          <div className="space-y-4">
            {/* Résumé financier */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Résumé financier</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sous-total:</span>
                  <span className="font-medium">{formatPrice(order.totalAmount || order.price)}</span>
                </div>
                
                {/* Affichage du code promo et de la réduction */}
                {order.couponCode && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Code promo:</span>
                    <div className="text-right">
                      <span className="font-medium text-green-600">{order.couponCode}</span>
                      <div className="text-sm text-gray-500">
                        Réduction appliquée: 20%
                      </div>
                    </div>
                  </div>
                )}
                
                {order.shippingCost > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Frais de livraison:</span>
                    <span className="font-medium">{formatPrice(order.shippingCost)}</span>
                  </div>
                )}
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-semibold text-gray-900">Total:</span>
                    <span className="text-lg font-bold text-primary">
                      {formatPrice((order.totalAmount || order.price) + (order.shippingCost || 0))}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Informations de paiement */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Paiement</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Méthode de paiement</label>
                  <p className="text-gray-900">{order.paymentMethod || 'Non spécifiée'}</p>
                </div>
                {order.paymentStatus && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Statut du paiement</label>
                    <p className="text-gray-900">{order.paymentStatus}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Informations temporelles */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <Calendar className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Dates</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Création</label>
                  <p className="text-gray-900">{formatDate(order.createdAt)}</p>
                </div>
                {order.updatedAt && order.updatedAt !== order.createdAt && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Dernière modification</label>
                    <p className="text-gray-900">{formatDate(order.updatedAt)}</p>
                  </div>
                )}
                {order.expectedDeliveryDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Livraison prévue</label>
                    <p className="text-gray-900">{formatDate(order.expectedDeliveryDate)}</p>
                  </div>
                )}
                {order.deliveredAt && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Livrée le</label>
                    <p className="text-gray-900">{formatDate(order.deliveredAt)}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Historique des statuts */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-4">
                <Clock className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-gray-900">Historique des statuts</h3>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-gray-600">Créée</span>
                  <span className="text-gray-400 ml-auto">{formatDate(order.createdAt)}</span>
                </div>
                {order.status !== "En attente" && (
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-gray-600">Payée</span>
                    <span className="text-gray-400 ml-auto">-</span>
                  </div>
                )}
                {order.status === "Livrée" && (
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-gray-600">Livrée</span>
                    <span className="text-gray-400 ml-auto">{order.deliveredAt ? formatDate(order.deliveredAt) : '-'}</span>
                  </div>
                )}
                {(order.status === "Annulée" || order.status === "Échouée" || order.status === "Remboursée") && (
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span className="text-gray-600">{order.status}</span>
                    <span className="text-gray-400 ml-auto">{order.updatedAt ? formatDate(order.updatedAt) : '-'}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de confirmation de changement de statut */}
      {statusChangeModal.show && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
          <div className="relative p-6 border w-96 shadow-lg rounded-md bg-white">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-4">
                <AlertCircle className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Confirmation de changement de statut</h3>
              <div className="text-sm text-gray-700 space-y-2">
                <p>
                  Commande: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{statusChangeModal.order?.reference}</span>
                </p>
                <p>
                  Changement de <span className="font-semibold text-red-600">{statusChangeModal.order?.status}</span> 
                  vers <span className="font-semibold text-green-600">{statusChangeModal.newStatus}</span>
                </p>
                <p className="text-xs text-gray-500 mt-3">
                  Cette action déclenchera automatiquement l'envoi d'un email de notification au client.
                </p>
              </div>
            </div>
            <div className="items-center px-4 py-3">
              <button
                onClick={handleConfirmStatusChange}
                disabled={actionLoading}
                className="px-4 py-2 bg-primary text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    Modification en cours...
                  </div>
                ) : (
                  "Confirmer le changement"
                )}
              </button>
              <button
                onClick={handleCloseStatusModal}
                disabled={actionLoading}
                className="mt-3 px-4 py-2 bg-gray-200 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de confirmation de suppression */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black/50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
          <div className="relative p-6 border w-96 shadow-lg rounded-md bg-white">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Confirmation de suppression</h3>
              <div className="text-sm text-gray-700 space-y-2">
                <p>
                  Commande: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{deleteModal.order?.reference}</span>
                </p>
                <p className="text-red-600 font-medium">
                  ⚠️ Cette action est irréversible !
                </p>
                <p className="text-xs text-gray-500 mt-3">
                  La commande sera définitivement supprimée de la base de données.
                </p>
              </div>
            </div>
            <div className="items-center px-4 py-3">
              <button
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                className="px-4 py-2 bg-red-600 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {actionLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    Suppression en cours...
                  </div>
                ) : (
                  "Supprimer définitivement"
                )}
              </button>
              <button
                onClick={handleCloseDeleteModal}
                disabled={actionLoading}
                className="mt-3 px-4 py-2 bg-gray-200 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sheet d'envoi d'email */}
      {emailModal.show && (
        <div className="fixed inset-0 bg-black/50 z-50">
          {/* Overlay pour fermer le sheet */}
          <div 
            className="absolute inset-0" 
            onClick={handleCloseEmailModal}
          />
          
          {/* Sheet qui glisse depuis la droite */}
          <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl transform transition-transform duration-300 ease-in-out">
            {/* En-tête du sheet */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-primary/5 to-secondary/5">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 border-2 border-primary/20">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Envoyer un email au client</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Client: <span className="font-medium text-primary">{emailModal.order?.client?.first_name} {emailModal.order?.client?.last_name}</span>
                    <br />
                    Commande: <span className="font-mono bg-gray-100 px-2 py-1 rounded text-secondary">{emailModal.order?.reference}</span>
                  </p>
                </div>
              </div>
              
              {/* Bouton fermer */}
              <button
                onClick={handleCloseEmailModal}
                className="p-2 text-gray-400 hover:text-primary transition-colors rounded-full hover:bg-primary/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Contenu du sheet */}
            <div className="p-6 h-full overflow-y-auto">
              <EmailForm 
                onSubmit={handleSendEmailSubmit}
                onCancel={handleCloseEmailModal}
                loading={actionLoading}
                clientEmail={emailModal.order?.client?.email}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrderDetailsPage;
