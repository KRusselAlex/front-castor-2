import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Percent,
  CreditCard,
  BarChart2,
  Settings,
  Tags,
  MessageSquare,
  Bell,
  Mail
} from "lucide-react";

const sidebarLinks = [
  {
    key: "dashboard",
    title: "Tableau de bord",
    icon: LayoutDashboard,
    link: "/admin/dashboard",
  },
  {
    key: "products",
    title: "Produits",
    icon: Package,
    link: "/admin/products",
  },
  { 
    key: "orders", 
    title: "Commandes", 
    icon: ShoppingCart, 
    link: "/admin/orders" 
  },
  { 
    key: "users", 
    title: "Utilisateurs", 
    icon: Users, 
    link: "/admin/users" 
  },
  {
    key: "categories",
    title: "Catégories",
    icon: Tags,
    link: "/admin/categories",
  },
  {
    key: "coupons",
    title: "Promotions",
    icon: Percent,
    link: "/admin/coupons",
  },
  {
    key: "payments",
    title: "Paiements",
    icon: CreditCard,
    link: "/admin/payments",
  },
  // {
  //   key: "messages",
  //   title: "Messages",
  //   icon: MessageSquare,
  //   link: "/admin/messages",
  // },
  // {
  //   key: "notifications",
  //   title: "Notifications",
  //   icon: Bell,
  //   link: "/admin/notifications",
  // },
  {
    key: "newsletter",
    title: "Newsletter",
    icon: Mail,
    link: "/admin/newsletter",
  },
  // {
  //   key: "analytics",
  //   title: "Statistiques",
  //   icon: BarChart2,
  //   link: "/admin/analytics",
  // },
  {
    key: "settings",
    title: "Paramètres",
    icon: Settings,
    link: "/admin/settings/app",
  },
];

export default sidebarLinks;
