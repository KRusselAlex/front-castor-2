import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchOrdersByUserThunk, changeOrderStatusThunk } from "../../store/ordersSlice";
import { ArrowLeft, Package, Truck, CreditCard, MapPin, Calendar, User, FileText } from "lucide-react";
import { formatDate } from "../../utils/dateUtils";
import { formatPrice } from "../../utils/priceUtils";
import { toast } from "react-toastify";
import "./OrderDetailsPage.css";
import CancelOrderModal from "../../components/common/CancelOrderModal";

const OrderDetailsPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { orders } = useSelector((state) => state.orders);
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelModal, setCancelModal] = useState({ isOpen: false, order: null });

  useEffect(() => {
    if (user && user._id) {
      dispatch(fetchOrdersByUserThunk(user._id));
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (orders.length > 0) {
      const foundOrder = orders.find(o => o._id === orderId);
      if (foundOrder) {
        setOrder(foundOrder);
      } else {
        toast.error("Commande non trouvée");
        navigate("/commandes");
      }
      setLoading(false);
    }
  }, [orders, orderId, navigate]);

  // Écouter les changements de statut pour fermer la modale
  useEffect(() => {
    if (order && order.status !== "En attente" && cancelModal.isOpen) {
      setCancelModal({ isOpen: false, order: null });
    }
  }, [order, cancelModal.isOpen]);

  const getStatusColor = (status) => {
    switch (status) {
      case "Livrée":
        return "bg-green-100 text-green-800 border-green-200";
      case "En attente":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Payée":
        return "bg-blue-100 text-blue-800 border-blue-200";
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

  const getStatusIcon = (status) => {
    switch (status) {
      case "Livrée":
        return "🎉";
      case "En attente":
        return "⏳";
      case "Payée":
        return "✅";
      case "Annulée":
        return "❌";
      case "Échouée":
        return "⚠️";
      case "Remboursée":
        return "💰";
      default:
        return "📋";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Chargement des détails de la commande...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  const handleCancelOrder = () => {
    setCancelModal({ isOpen: true, order });
  };

  const handleConfirmCancel = () => {
    dispatch(changeOrderStatusThunk({
      orderId: order._id,
      userId: user._id,
      newStatus: "Annulée"
    }));
    setCancelModal({ isOpen: false, order: null });
  };

  const handleCloseCancelModal = () => {
    setCancelModal({ isOpen: false, order: null });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
                 {/* En-tête avec bouton retour discret */}
         <div className="mb-6">
           <button
             onClick={() => navigate("/commandes")}
             className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-4 transition-colors text-sm"
           >
             <ArrowLeft className="h-4 w-4" />
             Retour aux commandes
           </button>
           
           {/* Titre et bouton d'annulation sur la même ligne */}
           <div className="flex items-center justify-between">
             <h1 className="text-3xl font-bold text-gray-900">Détails de la commande</h1>
             
             {/* Bouton d'annulation - seulement si la commande est en attente */}
             {order.status === "En attente" && (
               <button
                 onClick={handleCancelOrder}
                 className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
               >
                 <span>❌</span>
                 Annuler la commande
               </button>
             )}
           </div>
         </div>

        {/* Informations principales */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Carte principale */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Commande #{order.reference}
                  </h2>
                  <p className="text-gray-600">
                    Passée le {formatDate(order.createdAt)}
                  </p>
                </div>
                               <div className="text-right">
                 <div className={`inline-flex items-center gap-2 px-3 py-2 rounded-full border ${getStatusColor(order.status)}`}>
                   <span>{getStatusIcon(order.status)}</span>
                   <span className="font-medium">{order.status}</span>
                 </div>
               </div>
              </div>

              {/* Articles */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Articles commandés
                </h3>
                <div className="space-y-4">
                  {order.items && order.items.map((item, index) => (
                    <div key={item._id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {item.productName || 
                            (item.product && typeof item.product === 'object' 
                              ? item.product.name || item.product.title || 'Produit inconnu'
                              : 'Produit inconnu'
                            )
                          }
                        </h4>
                        <p className="text-sm text-gray-600">
                          Quantité: {item.quantity} × {formatPrice(item.unitPrice)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatPrice(item.totalPrice)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Résumé financier */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Résumé financier
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Sous-total</span>
                    <span>{formatPrice(order.totalAmount - (order.shippingCost || 0) - (order.taxAmount || 0))}</span>
                  </div>
                  
                  {/* Affichage du code promo utilisé */}
                  {order.couponCode && (
                    <div className="flex justify-between text-gray-600">
                      <span>Code promo</span>
                      <div className="text-right">
                        <span className="text-green-600 font-medium">{order.couponCode}</span>
                        <div className="text-sm text-gray-500">Réduction appliquée: 20%</div>
                      </div>
                    </div>
                  )}
                  
                  {order.taxAmount > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>TVA</span>
                      <span>{formatPrice(order.taxAmount)}</span>
                    </div>
                  )}
                  {order.shippingCost > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Livraison</span>
                      <span>{formatPrice(order.shippingCost)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-semibold text-gray-900 border-t pt-3">
                    <span>Total</span>
                    <span>{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Carte latérale */}
          <div className="space-y-6">
            {/* Informations de livraison */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                Livraison
              </h3>
              {order.shippingAddress && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">
                        {order.shippingAddress.street}
                      </p>
                      <p className="text-gray-600">
                        {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                      </p>
                      <p className="text-gray-600">
                        {order.shippingAddress.country}
                      </p>
                    </div>
                  </div>
                  {order.expectedDeliveryDate && (
                    <div className="flex items-center gap-3 pt-2 border-t">
                      <Calendar className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-600">Livraison prévue</p>
                        <p className="font-medium text-gray-900">
                          {formatDate(order.expectedDeliveryDate)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Informations client */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Client
              </h3>
              <div className="space-y-2">
                <p className="text-gray-900">
                  {/* <span className="font-medium">Nom:</span> {user?.firstName} {user?.lastName} */}
                </p>
                <p className="text-gray-900">
                  <span className="font-medium">Email:</span> {user?.email}
                </p>
                {user?.phone && (
                  <p className="text-gray-900">
                    <span className="font-medium">Téléphone:</span> {user.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Informations de commande */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Informations
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Référence:</span>
                  <span className="font-medium text-gray-900">{order.reference}</span>
                </div>
                {order.code && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Code:</span>
                    <span className="font-medium text-gray-900">{order.code}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Date de création:</span>
                  <span className="font-medium text-gray-900">{formatDate(order.createdAt)}</span>
                </div>
                {order.updatedAt && order.updatedAt !== order.createdAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Dernière mise à jour:</span>
                    <span className="font-medium text-gray-900">{formatDate(order.updatedAt)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Note de commande */}
        {order.note && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Note de commande</h3>
            <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
              {order.note}
            </p>
          </div>
        )}

        
       </div>

       {/* Modale de confirmation d'annulation */}
       <CancelOrderModal
         isOpen={cancelModal.isOpen}
         onClose={handleCloseCancelModal}
         onConfirm={handleConfirmCancel}
         orderReference={cancelModal.order?.reference}
         isLoading={false}
       />
     </div>
   );
 };

export default OrderDetailsPage;
