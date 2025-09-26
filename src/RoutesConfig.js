import React from "react";
import { Navigate } from "react-router-dom";

// Pages publiques
import HomePage from "./pages/HomePage/HomePage.jsx";
import CartPage from "./pages/CartPage/CartPage.jsx";
import CheckoutPage from "./pages/CheckoutPage/CheckoutPage.jsx";
import ProductDetailsPage from "./pages/ProductPage/productDetailsPage.jsx";
import CategoryPage from "./pages/CategoryPage/CategoryPage.jsx";
import ProductsPage from "./pages/ProductsPage/ProductsPage.jsx";

// Pages Service Client
import CentreAide from "./pages/ServiceClient/CentreAide.jsx";
import SuiviCommande from "./pages/ServiceClient/SuiviCommande.jsx";
import LivraisonRetours from "./pages/ServiceClient/LivraisonRetours.jsx";
import FAQ from "./pages/ServiceClient/FAQ.jsx";
import Contact from "./pages/ServiceClient/Contact.jsx";
import About from "./pages/About/About.jsx";
import Settings from "./pages/Settings/Settings.jsx";
import AppSettings from "./pages/admin/settings/AppSettings.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage/ResetPasswordPage.jsx";

// Pages administratives
import AdminLayout from "./pages/admin/sidebar/AdminLayout.jsx";
import Product from "./pages/admin/product-manage/Product.jsx";
import Users from "./pages/admin/Users/Users.jsx";
import Orders from "./pages/admin/Orders/Orders.jsx";
import AdminOrderDetailsPage from "./pages/admin/Orders/AdminOrderDetailsPage.jsx";
import Dashboard from "./pages/admin/dashboard/Dashboard.jsx";
import Categories from "./pages/admin/categories/Categories.jsx";
import Coupons from "./pages/admin/coupons/Coupons.jsx";
import CouponDetail from "./pages/admin/coupons/CouponDetail.jsx";
import Payments from "./pages/admin/payments/Payments.jsx";
import PaymentDetails from "./pages/admin/payments/PaymentDetails.jsx";
import Messages from "./pages/admin/messages/Messages.jsx";
import Notifications from "./pages/admin/notifications/Notifications.jsx";
import Newsletter from "./pages/admin/newsletter/Newsletter.jsx";
// import { OrderDetails, OrderList } from "./pages/OrderPage/index.jsx";
import OrderPage from "./pages/OrderPage/OrderPage";
import OrderDetailsPage from "./pages/OrderPage/OrderDetailsPage";

// Pages de paiement
import PaymentSuccessPage from "./pages/PaymentSuccessPage/PaymentSuccessPage.jsx";
import PaymentCancelledPage from "./pages/PaymentCancelledPage/PaymentCancelledPage.jsx";
import PaymentCallbackPage from "./pages/PaymentCallbackPage/PaymentCallbackPage.jsx";

// Composante de route protégée
import ProtectedRoute from "./ProtectedRoute";

const routes = [
  // Routes publiques
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/products",
    element: <ProductsPage />,
  },
  {
    path: "/cart",
    element: (
      <ProtectedRoute>
        <CartPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/checkout",
    element: (
      <ProtectedRoute>
        <CheckoutPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/products/:id",
    element: <ProductDetailsPage />,
  },
  {
    path: "/category/:categoryId",
    element: <CategoryPage />,
  },
  // Routes Service Client
  {
    path: "/aide",
    element: <CentreAide />,
  },
  {
    path: "/suivi-commande",
    element: <SuiviCommande />,
  },
  {
    path: "/livraison-retours",
    element: <LivraisonRetours />,
  },
  {
    path: "/faq",
    element: <FAQ />,
  },
  {
    path: "/contact",
    element: <Contact />,
  },
  {
    path: "/about",
    element: <About />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "/parametres",
    element: (
      <ProtectedRoute>
        <Settings />
      </ProtectedRoute>
    ),
  },
  // Routes commandes
  { 
    path: "/commandes", 
    element: (
      <ProtectedRoute>
        <OrderPage />
      </ProtectedRoute>
    ) 
  },
  { 
    path: "/commande/:orderId", 
    element: (
      <ProtectedRoute>
        <OrderDetailsPage />
      </ProtectedRoute>
    ) 
  },
  
  // Routes de paiement
  {
    path: "/payment-success",
    element: <PaymentSuccessPage />,
  },
  {
    path: "/payment-cancelled",
    element: <PaymentCancelledPage />,
  },
  {
    path: "/payment-callback",
    element: <PaymentCallbackPage />,
  },

  // Routes administratives (protégées)
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRole="Administrateur">
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "", element: <Navigate to="dashboard" replace /> },
      { path: "products", element: <Product /> },
      { path: "users", element: <Users /> },
      { path: "orders", element: <Orders /> },
      { path: "orders/:orderId", element: <AdminOrderDetailsPage /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "categories", element: <Categories /> },
      { path: "coupons", element: <Coupons /> },
      { path: "coupons/:id", element: <CouponDetail /> },
      { path: "payments", element: <Payments /> },
      { path: "payments/:id", element: <PaymentDetails /> },
      { path: "messages", element: <Messages /> },
      { path: "settings", element: <Settings /> },
      { path: "settings/app", element: <AppSettings /> },
      { path: "notifications", element: <Notifications /> },
      { path: "newsletter", element: <Newsletter /> },
    ],
  },

  // Redirection pour les routes inconnues
  {
    path: "*",
    element: <Navigate to="/" />,
  },
];

export default routes;
