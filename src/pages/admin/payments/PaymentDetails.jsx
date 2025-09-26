import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  CreditCard,
  Wallet,
  XCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Edit,
  User,
  Package,
  MapPin,
  Calendar,
  DollarSign,
  ShoppingCart,
  FileText,
  Phone,
  Mail,
  Globe,
  Building
} from 'lucide-react';
import { adminPaymentService } from '../../../services/adminPaymentService';
import { toast } from 'react-toastify';

const PaymentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadPaymentDetails();
  }, [id]);

  const loadPaymentDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Récupérer tous les paiements et filtrer par ID
      const data = await adminPaymentService.getAllPayments(1, 1000);
      const foundPayment = (data.payments || data || []).find(p => p._id === id);
      
      if (!foundPayment) {
        setError('Paiement non trouvé');
        return;
      }
      
      setPayment(foundPayment);
    } catch (err) {
      setError('Erreur lors du chargement des détails du paiement');
      console.error('Erreur:', err);
      toast.error('Erreur lors du chargement des détails');
    } finally {
      setLoading(false);
    }
  };





  const verifyNotchPayStatus = async () => {
    if (!payment?.providerReference) return;
    
    try {
      setUpdating(true);
      const result = await adminPaymentService.verifyNotchPayStatus(payment.providerReference);
      toast.success(`Statut vérifié: ${result.status}`);
      loadPaymentDetails(); // Recharger les données
    } catch (err) {
      toast.error('Erreur lors de la vérification du statut');
      console.error('Erreur:', err);
    } finally {
      setUpdating(false);
    }
  };

  // Fonctions utilitaires
  const getStatusColor = (status) => {
    switch (status) {
      case "success": return "bg-green-100 text-green-600";
      case "pending": return "bg-yellow-100 text-yellow-600";
      case "failed": return "bg-red-100 text-red-600";
      case "cancelled": return "bg-gray-100 text-gray-600";
      case "expired": return "bg-orange-100 text-orange-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

     const getStatusIcon = (status) => {
     switch (status) {
       case "success": return <AlertCircle className="w-4 h-4" />;
       case "pending": return <Clock className="w-4 h-4" />;
       case "failed": return <XCircle className="w-4 h-4" />;
       case "cancelled": return <XCircle className="w-4 h-4" />;
       case "expired": return <AlertCircle className="w-4 h-4" />;
       default: return <AlertCircle className="w-4 h-4" />;
     }
   };

  const getMethodIcon = (method) => {
    switch (method) {
      case "card": return <CreditCard className="w-5 h-5" />;
      case "mobile_money": return <Wallet className="w-5 h-5" />;
      case "bank_transfer": return <CreditCard className="w-5 h-5" />;
      default: return <CreditCard className="w-5 h-5" />;
    }
  };

  const getMethodLabel = (method) => {
    switch (method) {
      case "card": return "Carte bancaire";
      case "mobile_money": return "Mobile Money";
      case "bank_transfer": return "Virement bancaire";
      default: return method;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "success": return "Réussi";
      case "pending": return "En attente";
      case "failed": return "Échoué";
      case "cancelled": return "Annulé";
      case "expired": return "Expiré";
      default: return status;
    }
  };

  const formatAmount = (amount) => {
    if (!amount) return "0 XAF";
    return new Intl.NumberFormat('fr-FR').format(amount) + " XAF";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary mb-4" />
          <p className="text-gray-600">Chargement des détails...</p>
        </div>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Erreur</h3>
        <p className="text-gray-600 mb-4">{error || 'Paiement non trouvé'}</p>
        <button
          onClick={() => navigate('/admin/payments')}
          className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          Retour aux paiements
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête avec navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/payments')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Détails du paiement</h1>
            <p className="text-gray-600">Référence: {payment.reference}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          {payment.providerReference && (
            <button
              onClick={verifyNotchPayStatus}
              disabled={updating}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${updating ? 'animate-spin' : ''}`} />
              Vérifier statut
            </button>
          )}
          

        </div>
      </div>

      {/* Statut principal */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Statut du paiement</h2>
          <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(payment.status)}`}>
            {getStatusIcon(payment.status)}
            {getStatusLabel(payment.status)}
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900 mb-2">
              {formatAmount(payment.amount)}
            </div>
            <p className="text-sm text-gray-600">Montant total</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-900 mb-2">
              {getMethodLabel(payment.method)}
            </div>
            <p className="text-sm text-gray-600">Méthode de paiement</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-semibold text-gray-900 mb-2">
              {payment.currency || 'XAF'}
            </div>
            <p className="text-sm text-gray-600">Devise</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Informations du paiement */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-600" />
            Informations du paiement
          </h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Référence</span>
              <span className="text-sm text-gray-900 font-mono">{payment.reference}</span>
            </div>
            
            {payment.providerReference && (
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Réf. Fournisseur</span>
                <span className="text-sm text-gray-900 font-mono">{payment.providerReference}</span>
              </div>
            )}
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Fournisseur</span>
              <span className="text-sm text-gray-900">{payment.provider || 'Notch Pay'}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Méthode</span>
              <span className="text-sm text-gray-900 flex items-center gap-2">
                {getMethodIcon(payment.method)}
                {getMethodLabel(payment.method)}
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Date de création</span>
              <span className="text-sm text-gray-900">{formatDate(payment.createdAt)}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Dernière vérification</span>
              <span className="text-sm text-gray-900">{formatDate(payment.lastVerifiedAt)}</span>
            </div>
            
            {payment.description && (
              <div className="pt-2">
                <span className="text-sm font-medium text-gray-600 block mb-2">Description</span>
                <p className="text-sm text-gray-900">{payment.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Informations du client */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-green-600" />
            Informations du client
          </h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Nom complet</span>
              <span className="text-sm text-gray-900">
                {payment.user?.first_name && payment.user?.last_name 
                  ? `${payment.user.first_name} ${payment.user.last_name}`
                  : payment.customerName || 'N/A'
                }
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Nom d'utilisateur</span>
              <span className="text-sm text-gray-900">{payment.user?.username || 'N/A'}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                <Mail className="w-4 h-4" />
                Email
              </span>
              <span className="text-sm text-gray-900">{payment.user?.email || payment.customerEmail || 'N/A'}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                <Phone className="w-4 h-4" />
                Téléphone
              </span>
              <span className="text-sm text-gray-900">{payment.user?.phone || payment.customerPhone || 'N/A'}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                <Globe className="w-4 h-4" />
                Pays
              </span>
              <span className="text-sm text-gray-900">{payment.user?.country || 'N/A'}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                <Building className="w-4 h-4" />
                Ville
              </span>
              <span className="text-sm text-gray-900">{payment.user?.city || 'N/A'}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Statut compte</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                payment.user?.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
              }`}>
                {payment.user?.status === 'active' ? 'Actif' : 'Inactif'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Informations de la commande */}
      {payment.order && (
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-purple-600" />
            Informations de la commande
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Référence</span>
                <span className="text-sm text-gray-900 font-mono">{payment.order.reference}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Code</span>
                <span className="text-sm text-gray-900 font-mono">{payment.order.code}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Statut</span>
                <span className="text-sm text-gray-900">{payment.order.status}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Statut paiement</span>
                <span className="text-sm text-gray-900">{payment.order.paymentStatus}</span>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                  <DollarSign className="w-4 h-4" />
                  Montant total
                </span>
                <span className="text-sm text-gray-900 font-semibold">{formatAmount(payment.order.totalAmount)}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Frais de livraison</span>
                <span className="text-sm text-gray-900">{formatAmount(payment.order.shippingCost)}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Taxes</span>
                <span className="text-sm text-gray-900">{formatAmount(payment.order.taxAmount || 0)}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Date de livraison
                </span>
                <span className="text-sm text-gray-900">{formatDate(payment.order.expectedDeliveryDate)}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-b border-gray-100">
                <span className="text-sm font-medium text-gray-600">Date de création</span>
                <span className="text-sm text-gray-900">{formatDate(payment.order.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Adresse de livraison */}
          {payment.order.shippingAddress && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-red-600" />
                Adresse de livraison
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm font-medium text-gray-600 block mb-1">Ville</span>
                    <span className="text-sm text-gray-900">{payment.order.shippingAddress.city || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600 block mb-1">District</span>
                    <span className="text-sm text-gray-900">{payment.order.shippingAddress.district || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600 block mb-1">Pays</span>
                    <span className="text-sm text-gray-900">{payment.order.shippingAddress.country || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-sm font-medium text-gray-600 block mb-1">Téléphone</span>
                    <span className="text-sm text-gray-900">{payment.order.shippingAddress.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Produits de la commande */}
          {payment.order.items && payment.order.items.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
                Produits commandés
              </h4>
              <div className="bg-gray-50 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantité</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix unitaire</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {payment.order.items.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-100">
                        <td className="px-4 py-3 text-sm text-gray-900 font-medium">{item.productName}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{item.quantity}</td>
                        <td className="px-4 py-3 text-sm text-gray-900">{formatAmount(item.unitPrice)}</td>
                        <td className="px-4 py-3 text-sm text-gray-900 font-semibold">{formatAmount(item.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Note de la commande */}
          {payment.order.note && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-md font-medium text-gray-900 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-600" />
                Note de la commande
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-900">{payment.order.note}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Métadonnées et informations techniques */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations techniques</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">ID du paiement</span>
              <span className="text-sm text-gray-900 font-mono text-xs">{payment._id}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Webhook traité</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                payment.webhookProcessed ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
              }`}>
                {payment.webhookProcessed ? 'Oui' : 'Non'}
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Version</span>
              <span className="text-sm text-gray-900">{payment.__v}</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Date de création</span>
              <span className="text-sm text-gray-900">{formatDate(payment.createdAt)}</span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-gray-100">
              <span className="text-sm font-medium text-gray-600">Dernière mise à jour</span>
              <span className="text-sm text-gray-900">{formatDate(payment.updatedAt)}</span>
            </div>
            
            {payment.metadata && Object.keys(payment.metadata).length > 0 && (
              <div className="pt-2">
                <span className="text-sm font-medium text-gray-600 block mb-2">Métadonnées</span>
                <div className="bg-gray-50 p-3 rounded-lg">
                  {Object.entries(payment.metadata).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center py-1">
                      <span className="text-xs text-gray-600">{key}:</span>
                      <span className="text-xs text-gray-900">{String(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;
