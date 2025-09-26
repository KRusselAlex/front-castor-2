import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { cartThunks } from "../../store/cartSlice";
import {
  CirclePlus,
  CircleMinus,
  Trash2,
  ShoppingCart,
  Package,
  Truck,
  ArrowRight,
} from "lucide-react";
import { useOrder } from '../../Hooks/useOrders';
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom';
import { createOrder } from "../../services/orderService";

function CartPage() {
  const cartItems = useSelector((state) => state.cart.items) || [];
  const userId = useSelector((state) => state.auth.user?._id);
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const { order, loading, error, placeOrder } = useOrder();
  const navigate = useNavigate();

  useEffect(() => {
    if (userId) {
      dispatch(cartThunks.fetchCart(userId));
    }
  }, [userId, dispatch]);

  const total = cartItems.reduce(
    (total, item) => total + Number(item.unitPrice ?? 0) * (item.quantity ?? 1),
    0
  );

  const handleQuantityUpdate = async (item, newQuantity) => {
    // Validation des données
    if (!userId) {
      toast.error("Utilisateur non connecté");
      return;
    }

    if (!item || !item.product) {
      toast.error("Données du produit manquantes");
      return;
    }

    if (!item.product._id) {
      toast.error("Identifiant du produit manquant");
      return;
    }

    if (newQuantity < 1) {
      toast.error("La quantité doit être supérieure à 0");
      return;
    }

    const updateData = {
      userId: userId.toString(),
      productId: item.product._id.toString(),
      quantity: parseInt(newQuantity),
      variantId: item.variantId ? item.variantId.toString() : null
    };

    try {
      const result = await dispatch(cartThunks.updateCartItemQuantityAsync(updateData)).unwrap();
      toast.success("Quantité mise à jour avec succès");
    } catch (error) {
      toast.error(error.message || "Erreur lors de la mise à jour de la quantité");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 min-h-[400px] bg-white">
        <div className="bg-gray-50 rounded-full p-6 mb-6">
          <ShoppingCart className="w-12 h-12 text-gray-400" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Votre panier est vide</h2>
        <p className="text-gray-500 mb-8 text-center">Découvrez nos produits et ajoutez-les à votre panier</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-md">
          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
            <Package className="w-6 h-6 text-primary mr-3" />
            <div>
              <p className="font-medium text-gray-900">Livraison gratuite</p>
              <p className="text-sm text-gray-500">Pour les commandes &gt; 50€</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-gray-50 rounded-lg">
            <Truck className="w-6 h-6 text-primary mr-3" />
            <div>
              <p className="font-medium text-gray-900">Retours gratuits</p>
              <p className="text-sm text-gray-500">Sous 30 jours</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 py-8 px-2 sm:px-4">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Liste des produits du panier, scrollable */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-primary mb-4 tracking-tight">Mon Panier</h2>
          <div className="max-h-[90vh] overflow-y-auto pr-2 space-y-4">
            <AnimatePresence>
              {cartItems.map((item, idx) => (
                <motion.div
                  key={`${item.product?._id || idx}-${item.variantId || ''}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-row items-center bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow p-3 gap-4 border border-gray-100 relative group min-h-[90px]"
                >
                  <div className="relative flex-shrink-0 w-16 h-16 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 cursor-pointer hover:shadow-md hover:border-primary/50 transition-all duration-300">
                    <img
                      src={
                        item.product &&
                        item.product.images &&
                        item.product.images.length > 0 &&
                        item.product.images[0] !== ""
                          ? item.product.images[0]
                          : "https://dummyimage.com/150x150/d9d9d9/555555"
                      }
                      alt={item.product?.name || 'Produit'}
                      className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105 cursor-pointer"
                      onClick={() => navigate(`/products/${item.product._id}`)}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "https://dummyimage.com/150x150/d9d9d9/555555";
                      }}
                    />
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-300 rounded-lg pointer-events-none"></div>
                  </div>
                  <div className="flex-1 min-w-0 w-full flex flex-col gap-1">
                    <div className="flex flex-row items-center justify-between gap-2">
                      <h3 
                        className="text-base font-semibold text-gray-900 truncate cursor-pointer hover:text-primary hover:underline transition-all duration-200"
                        onClick={() => navigate(`/products/${item.product._id}`)}
                        title="Cliquez pour voir les détails du produit"
                      >
                        {item.product?.name || 'Produit'}
                      </h3>
                      <button
                        onClick={() => dispatch(cartThunks.removeFromCartAsync({ userId, productId: item.product?._id, variantId: item.variantId || null }))}
                        className="text-red-500 hover:bg-red-50 rounded-full p-1 transition-colors"
                        title="Retirer du panier"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex flex-row items-center justify-between gap-2 mt-1">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQuantityUpdate(item, item.quantity - 1)}
                          className="p-1 rounded border border-gray-200 bg-gray-50 hover:bg-primary hover:text-white transition-colors disabled:opacity-50"
                          disabled={item.quantity <= 1}
                          aria-label="Diminuer la quantité"
                        >
                          <CircleMinus className="w-5 h-5" />
                        </button>
                        <span className="w-8 text-center font-semibold text-gray-900 text-base select-none">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityUpdate(item, item.quantity + 1)}
                          className="p-1 rounded border border-gray-200 bg-gray-50 hover:bg-primary hover:text-white transition-colors"
                          aria-label="Augmenter la quantité"
                        >
                          <CirclePlus className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Unitaire</p>
                        <p className="text-base font-bold text-primary">{Number(item.unitPrice ?? 0).toLocaleString()} XAF</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Total</p>
                        <p className="text-base font-bold text-secondary">{(Number(item.unitPrice ?? 0) * (item.quantity ?? 1)).toLocaleString()} XAF</p>
                      </div>
                    </div>
                    {/* Zone d'état de commande (à brancher selon ta logique) */}
                    <div className="mt-1">
                      {/* Exemple : Afficher l'état de la commande si disponible */}
                      {item.orderStatus && (
                        <span className="inline-block px-2 py-1 text-xs rounded bg-blue-100 text-blue-700 font-medium">
                          {item.orderStatus}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
        {/* Résumé sticky */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-white rounded-xl shadow-lg p-6 space-y-6 border border-gray-100">
            <h3 className="text-xl font-bold text-primary mb-4">Résumé</h3>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">Sous-total</span>
              <span className="text-lg font-medium text-gray-900">{total.toLocaleString()} XAF</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">Livraison</span>
              <span className="text-lg font-medium text-gray-900">{total > 50 ? "Gratuite" : "5.99 XAF"}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-gray-200">
              <span className="text-gray-600">Total</span>
              <span className="text-xl font-bold text-primary">{(total + (total > 50 ? 0 : 5.99)).toLocaleString()} XAF</span>
            </div>
            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-primary text-white py-3 px-4 rounded-lg hover:bg-primary/90 transition-all flex items-center justify-center gap-2 text-base font-medium shadow-md"
            >
              <span>Procéder au paiement</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            {error && (
              <div className="mt-4 text-center text-red-500 font-semibold">
                {error}
              </div>
            )}
            <p className="text-xs text-gray-500 text-center mt-4">
              Les prix incluent la TVA. Livraison gratuite à partir de 50 XAF d'achat.
            </p>
          </div>
        </div>
      </div>
      
    </div>
  );
}

export default CartPage;
