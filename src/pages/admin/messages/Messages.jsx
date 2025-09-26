import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Mail, 
  Edit,
  Trash2,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Star,
  StarHalf,
  MessageSquare,
  Phone,
  MapPin
} from 'lucide-react';

const Messages = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Données mockées pour les messages
  const messages = [
    {
      id: "MSG001",
      sender: "Jean Dupont",
      email: "jean@example.com",
      phone: "+237 6XX XXX XXX",
      subject: "Question sur le produit iPhone 13 Pro",
      content: "Bonjour, je souhaite savoir si l'iPhone 13 Pro est disponible en stock...",
      status: "Non lu",
      date: "2024-01-30",
      priority: "Haute",
      category: "Support produit"
    },
    {
      id: "MSG002",
      sender: "Marie Martin",
      email: "marie@example.com",
      phone: "+237 6XX XXX XXX",
      subject: "Problème de livraison",
      content: "J'ai commandé un MacBook Air il y a 5 jours et je n'ai toujours pas reçu...",
      status: "En cours",
      date: "2024-01-29",
      priority: "Moyenne",
      category: "Livraison"
    },
    {
      id: "MSG003",
      sender: "Pierre Durand",
      email: "pierre@example.com",
      phone: "+237 6XX XXX XXX",
      subject: "Retour de produit",
      content: "Je souhaite retourner mon AirPods Pro car il ne fonctionne pas correctement...",
      status: "Résolu",
      date: "2024-01-28",
      priority: "Basse",
      category: "Retour"
    }
  ];

  const statusOptions = [
    { value: "all", label: "Tous" },
    { value: "unread", label: "Non lu" },
    { value: "in_progress", label: "En cours" },
    { value: "resolved", label: "Résolu" }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Non lu":
        return "bg-blue-100 text-blue-600";
      case "En cours":
        return "bg-yellow-100 text-yellow-600";
      case "Résolu":
        return "bg-green-100 text-green-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Haute":
        return "text-red-600";
      case "Moyenne":
        return "text-yellow-600";
      case "Basse":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Messages</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Nouveau message
          </button>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher un message..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filtres
            </button>
          </div>
        </div>
      </div>

      {/* Liste des messages */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] flex items-center justify-center text-white font-medium text-lg">
                  {message.sender[0]}
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">{message.sender}</h3>
                  <p className="text-sm text-gray-500">{message.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-1 hover:bg-gray-100 rounded-full">
                  <Edit className="w-4 h-4" />
                </button>
                <button className="p-1 hover:bg-gray-100 rounded-full">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Sujet</span>
                <span className="font-medium">{message.subject}</span>
              </div>
              <div className="text-sm text-gray-600 line-clamp-2">
                {message.content}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Mail className="w-4 h-4" />
                  <span>Email</span>
                </div>
                <div className="text-sm">{message.email}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Phone className="w-4 h-4" />
                  <span>Téléphone</span>
                </div>
                <div className="text-sm">{message.phone}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Date</span>
                </div>
                <div className="text-sm">{message.date}</div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Star className="w-4 h-4" />
                  <span>Priorité</span>
                </div>
                <span className={`text-sm font-medium ${getPriorityColor(message.priority)}`}>
                  {message.priority}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MessageSquare className="w-4 h-4" />
                  <span>Statut</span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(message.status)}`}>
                  {message.status === "Non lu" ? (
                    <Star className="w-4 h-4" />
                  ) : message.status === "En cours" ? (
                    <StarHalf className="w-4 h-4" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  {message.status}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Messages; 