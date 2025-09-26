import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Download, 
  MoreVertical,
  Edit,
  Trash2,
  UserPlus,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  XCircle,
  X,
  Clock,
  HelpCircle
} from 'lucide-react';
import { TooltipRoot, TooltipTrigger, TooltipContent, UserActions } from '../../../components/ui';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClientsThunk, setPage } from '../../../store/clientsSlice';
import { fetchAdministratorsThunk } from '../../../store/administratorSlice';

import AddUserModal from '../../../components/AddUserModal';
import debounce from 'lodash/debounce';
import { toast } from 'react-toastify';
import ExitConfirmationModal from '../../../components/ExitConfirmationModal';
import { deleteClient, updateClient, createClient } from '../../../services/clientService';
import { deleteAdministrator, updateAdministrator, createAdministrator } from '../../../services/administratorService';
import EditUserModal from '../../../components/EditUserModal';

const Users = () => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('clients'); // 'clients' ou 'administrators'

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [filters, setLocalFilters] = useState({
    first_name: '',
    last_name: '',
    email: '',
    isVerified: null,
    isDelete: null
  });
  const [confirmModal, setConfirmModal] = useState({ open: false, action: null, user: null });
  const [loadingAction, setLoadingAction] = useState(false);
  const [editModal, setEditModal] = useState({ open: false, user: null });

  // Sélecteurs pour les clients avec valeurs par défaut
  const clientsState = useSelector((state) => state.clients || {});
  const { 
    items: clients = [], 
    pagination: clientsPagination = { currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 10 }, 
    status: clientsStatus = 'idle',
    error: clientsError = null 
  } = clientsState;

  // Sélecteurs pour les administrateurs avec valeurs par défaut
  const adminsState = useSelector((state) => state.administrators || {});
  const { 
    items: administrators = [], 
    pagination: adminsPagination = { currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 10 }, 
    status: adminsStatus = 'idle',
    error: adminsError = null 
  } = adminsState;

  // Fonction de filtrage des utilisateurs basée sur la recherche
  const getFilteredUsers = useCallback(() => {
    const users = activeTab === 'clients' ? clients : administrators;
    
    if (!searchQuery.trim()) {
      return users;
    }

    const query = searchQuery.toLowerCase().trim();
    
    return users.filter(user => {
      // Recherche dans nom, prénom, email, téléphone, ville, pays
      return (
        (user.first_name && user.first_name.toLowerCase().includes(query)) ||
        (user.last_name && user.last_name.toLowerCase().includes(query)) ||
        (user.email && user.email.toLowerCase().includes(query)) ||
        (user.phone && user.phone.toLowerCase().includes(query)) ||
        (user.city && user.city.toLowerCase().includes(query)) ||
        (user.country && user.country.toLowerCase().includes(query))
      );
    });
  }, [searchQuery, activeTab, clients, administrators]);

  // Utilisateurs filtrés
  const filteredUsers = getFilteredUsers();

  // Pagination des résultats filtrés
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentUsers = filteredUsers.slice(startIndex, endIndex);

  // Réinitialiser la pagination quand la recherche change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab]);

  useEffect(() => {
    if (activeTab === 'clients') {
      dispatch(fetchClientsThunk({ 
        page: 1, 
        limit: 100 // Charger plus d'éléments pour la recherche locale
      }));
    } else {
      dispatch(fetchAdministratorsThunk({ 
        page: 1, 
        limit: 100 // Charger plus d'éléments pour la recherche locale
      }));
    }
  }, [dispatch, activeTab]);

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
  };

  const handleStatusChange = (e) => {
    const value = e.target.value;
    setLocalFilters(prev => ({
      ...prev,
      isVerified: value === 'all' ? null : value === 'verified',
      isDelete: value === 'all' ? null : value === 'deleted'
    }));
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setCurrentPage(1);
    setLocalFilters({
      first_name: '',
      last_name: '',
      email: '',
      isVerified: null,
      isDelete: null
    });
  };

  const getStatusColor = (user) => {
    if (user.isDelete) return "bg-red-100 text-red-600";
    if (!user.isVerified) return "bg-yellow-100 text-yellow-600";
    return "bg-green-100 text-green-600";
  };

  const getStatusIcon = (user) => {
    if (user.isDelete) return <XCircle className="w-4 h-4" />;
    if (!user.isVerified) return <Clock className="w-4 h-4" />;
    return <CheckCircle className="w-4 h-4" />;
  };

  const getStatusText = (user) => {
    if (user.isDelete) return 'Supprimé';
    if (!user.isVerified) return 'En attente';
    return 'Vérifié';
  };

  const getStatusActiveColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-600';
      case 'inactive':
        return 'bg-red-100 text-red-600';
      case 'suspended':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusActiveText = (status) => {
    switch (status) {
      case 'active':
        return 'Actif';
      case 'inactive':
        return 'Inactif';
      case 'suspended':
        return 'Suspendu';
      default:
        return 'Inconnu';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "bg-purple-100 text-purple-600";
      case "custumer":
        return "bg-blue-100 text-blue-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  // Fonction pour afficher le chargement
  const renderLoadingState = () => (
    <tr>
      <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
        Chargement...
      </td>
    </tr>
  );

  // Fonction pour afficher l'état vide
  const renderEmptyState = () => (
    <tr>
      <td colSpan="7" className="px-6 py-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
            <Search className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              {searchQuery ? 'Aucun résultat trouvé' : 'Aucun utilisateur'}
            </h3>
            <p className="text-gray-500">
              {searchQuery 
                ? `Aucun utilisateur ne correspond à votre recherche "${searchQuery}"`
                : 'Commencez par ajouter des utilisateurs ou vérifiez vos filtres'
              }
            </p>
          </div>
        </div>
      </td>
    </tr>
  );



  const handleAddUser = async (userData) => {
    try {
      console.log('[USERS] Payload envoyé à l\'API:', userData);
      if (activeTab === 'administrators') {
        await createAdministrator(userData);
        toast.success('Administrateur ajouté avec succès');
        dispatch(fetchAdministratorsThunk({ 
          page: adminsPagination.currentPage, 
          limit: adminsPagination.itemsPerPage,
          ...filters
        }));
      } else {
        await createClient(userData);
        toast.success('Client ajouté avec succès');
        dispatch(fetchClientsThunk({ 
          page: clientsPagination.currentPage, 
          limit: clientsPagination.itemsPerPage,
          ...filters
        }));
      }
      setShowAddUserModal(false);
    } catch (e) {
      const message = e.response?.data?.message || "Erreur lors de l'ajout de l'utilisateur";
      toast.error(message);
      console.error('Erreur API:', e.response?.data || e);
    }
  };

  const exportToCSV = () => {
    try {
      const data = activeTab === 'clients' ? clients : administrators;
      
      if (data.length === 0) {
        toast.warning('Aucune donnée à exporter');
        return;
      }

      // En-têtes du CSV
      const headers = [
        'Nom',
        'Prénom',
        'Email',
        'Téléphone',
        'Ville',
        'Pays',
        'Rôle',
        'Statut',
        'Date d\'inscription'
      ];

      // Préparation des données
      const csvContent = [
        headers.join(','),
        ...data.map(user => [
          `"${user.last_name}"`,
          `"${user.first_name}"`,
          `"${user.email}"`,
          `"${user.phone || ''}"`,
          `"${user.city || ''}"`,
          `"${user.country || ''}"`,
          `"${user.role === 'custumer' ? 'Client' : 'Administrateur'}"`,
          `"${user.status === 'active' ? 'Actif' : 'Inactif'}"`,
          `"${new Date(user.createdAt).toLocaleDateString()}"`
        ].join(','))
      ].join('\n');

      // Création du fichier
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `${activeTab === 'clients' ? 'clients' : 'administrateurs'}_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Exportation réussie');
    } catch (error) {
      console.error('Erreur lors de l\'exportation:', error);
      toast.error('Erreur lors de l\'exportation');
    }
  };

  // Action de suppression
  const handleDelete = (user) => {
    setConfirmModal({ open: true, action: 'delete', user });
  };

  // Action de désactivation/activation
  const handleToggleActive = (user) => {
    setConfirmModal({ open: true, action: 'toggle', user });
  };

  // Action d'édition
  const handleEdit = (user) => {
    setEditModal({ open: true, user });
  };

  // Confirmation
  const handleConfirm = async () => {
    if (!confirmModal.user) return;
    setLoadingAction(true);
    try {
      if (confirmModal.action === 'delete') {
        if (activeTab === 'clients') {
          await deleteClient(confirmModal.user._id);
          dispatch(fetchClientsThunk({ page: clientsPagination.currentPage, limit: clientsPagination.itemsPerPage, ...filters }));
        } else {
          await deleteAdministrator(confirmModal.user._id);
          dispatch(fetchAdministratorsThunk({ page: adminsPagination.currentPage, limit: adminsPagination.itemsPerPage, ...filters }));
        }
      } else if (confirmModal.action === 'toggle') {
        const newStatus = confirmModal.user.status === 'active' ? 'inactive' : 'active';
        if (activeTab === 'clients') {
          await updateClient(confirmModal.user._id, { status: newStatus });
          dispatch(fetchClientsThunk({ page: clientsPagination.currentPage, limit: clientsPagination.itemsPerPage, ...filters }));
        } else {
          await updateAdministrator(confirmModal.user._id, { status: newStatus });
          dispatch(fetchAdministratorsThunk({ page: adminsPagination.currentPage, limit: adminsPagination.itemsPerPage, ...filters }));
        }
      }
    } catch (e) {
      const message = e.response?.data?.message || "Erreur lors de la modification du statut";
      toast.error(message);
      console.error('Erreur API:', e.response?.data || e);
    }
    setLoadingAction(false);
    setConfirmModal({ open: false, action: null, user: null });
  };

  // Annulation
  const handleCancel = () => {
    setConfirmModal({ open: false, action: null, user: null });
  };

  // Soumission du formulaire d'édition
  const handleEditSubmit = async (data) => {
    if (!editModal.user) return;
    // Correction du payload pour l'API backend
    const payload = { ...data };
    // On retire le champ 'admin' (non attendu en update, ou alors optionnel)
    if (typeof payload.admin !== 'undefined') delete payload.admin;
    // On force le rôle si admin
    if (activeTab === 'administrators') {
      payload.role = 'admin';
    } else {
      payload.role = 'custumer';
    }
    // On retire le champ password si vide (pour ne pas l'écraser)
    if (!payload.password) delete payload.password;
    await (activeTab === 'clients'
      ? updateClient(editModal.user._id, payload)
      : updateAdministrator(editModal.user._id, payload)
    );
    dispatch(
      activeTab === 'clients'
        ? fetchClientsThunk({ page: clientsPagination.currentPage, limit: clientsPagination.itemsPerPage, ...filters })
        : fetchAdministratorsThunk({ page: adminsPagination.currentPage, limit: adminsPagination.itemsPerPage, ...filters })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Utilisateurs</h1>
        <div className="flex gap-2">
          {activeTab === 'administrators' && (
            <button 
              onClick={() => setShowAddUserModal(true)}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-dark flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              Ajouter un administrateur
            </button>
          )}
          <button 
            onClick={exportToCSV}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exporter
          </button>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex border-b border-gray-200">
        <button
          className={`px-4 py-2 text-sm font-medium ${
            activeTab === 'clients'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => handleTabChange('clients')}
        >
          Clients
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium ${
            activeTab === 'administrators'
              ? 'text-primary border-b-2 border-primary'
              : 'text-gray-500 hover:text-gray-700'
          }`}
          onClick={() => handleTabChange('administrators')}
        >
          Administrateurs
        </button>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-4 rounded-xl shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Rechercher par nom, prénom, email, téléphone, ville ou pays..."
                className="w-full pl-10 pr-10 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                value={searchQuery}
                onChange={handleSearch}
              />
              {searchQuery && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {(clientsStatus === 'loading' || adminsStatus === 'loading') && (
                <div className="absolute right-10 top-1/2 transform -translate-y-1/2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                </div>
              )}
            </div>
            {searchQuery && (
              <p className="text-sm text-gray-500 mt-2">
                Recherche en cours pour : "{searchQuery}" - {filteredUsers.length} résultat{filteredUsers.length > 1 ? 's' : ''} trouvé{filteredUsers.length > 1 ? 's' : ''}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <select
              className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              onChange={handleStatusChange}
            >
              <option value="all">Tous les statuts</option>
              <option value="verified">Vérifiés</option>
              <option value="pending">En attente</option>
              <option value="deleted">Supprimés</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tableau des utilisateurs */}
      <div className="bg-white rounded-xl shadow-sm">
        {/* En-tête avec statistiques */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h3 className="text-lg font-medium text-gray-900">
                {activeTab === 'clients' ? 'Clients' : 'Administrateurs'}
              </h3>
              <span className="text-sm text-gray-500">
                {searchQuery 
                  ? `${filteredUsers.length} résultat${filteredUsers.length > 1 ? 's' : ''} trouvé${filteredUsers.length > 1 ? 's' : ''}`
                  : `${filteredUsers.length} utilisateur${filteredUsers.length > 1 ? 's' : ''} au total`
                }
              </span>
              {(clientsStatus === 'loading' || adminsStatus === 'loading') && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                  Chargement...
                </div>
              )}
            </div>
            {searchQuery && (
              <div className="text-sm text-gray-600">
                Recherche : "{searchQuery}"
              </div>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-64">
                   Nom
                 </th>
                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48">
                   Localisation
                 </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                  Rôle
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                  Vérifié
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                  Date d'inscription
                </th>
                                 <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">
                   <div className="flex items-center gap-2">
                     <span>Actions</span>
                     <TooltipRoot>
                       <TooltipTrigger>
                         <HelpCircle className="w-4 h-4 text-gray-400 cursor-help hover:text-gray-600 transition-colors" />
                       </TooltipTrigger>
                       <TooltipContent className="min-w-[280px]">
                         <div className="mb-3 font-semibold border-b border-gray-700 pb-2 text-sm">Guide des actions :</div>
                         <div className="mb-2">• <span className="text-blue-400 font-medium">Éditer</span> : Visible si statut ≠ "Actif"</div>
                         <div className="mb-2">• <span className="text-red-400 font-medium">Supprimer</span> : Visible si non vérifié</div>
                         <div className="mb-2">• <span className="text-orange-400 font-medium">Désactiver</span> : Visible si "Actif"</div>
                         <div className="mb-2">• <span className="text-green-400 font-medium">Activer</span> : Visible si "Inactif/Suspendu"</div>
                         <div className="mt-3 pt-2 border-t border-gray-700 text-gray-300 text-xs italic">Survolez pour plus d'infos</div>
                       </TooltipContent>
                     </TooltipRoot>
                   </div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {activeTab === 'clients' ? (
                clientsStatus === 'loading' ? (
                  renderLoadingState()
                ) : currentUsers.length === 0 ? (
                  renderEmptyState()
                ) : (
                  currentUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] flex items-center justify-center text-white font-medium">
                            {user.first_name[0]}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.first_name} {user.last_name}
                            </div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{user.city}, {user.country}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${getRoleColor(user.role)}`}>
                          {user.role === 'custumer' ? 'Client' : 'Administrateur'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusActiveColor(user.status)}`}>
                          {getStatusActiveText(user.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(user)}`}>
                          {getStatusIcon(user)}
                          {getStatusText(user)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          {user.status !== 'active' && (
                          <button 
                            className="p-1 hover:bg-blue-100 rounded-full group"
                            onClick={() => handleEdit(user)}
                            title="Éditer"
                          >
                            <Edit className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
                          </button>
                          )}
                          {!user.isVerified && (
                          <button 
                            className="p-1 hover:bg-red-100 rounded-full group"
                            onClick={() => handleDelete(user)}
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                          </button>
                          )}
                          <button 
                            className={`p-1 rounded-full group ${user.status === 'active' ? 'hover:bg-orange-100' : 'hover:bg-green-100'}`}
                            onClick={() => handleToggleActive(user)}
                            title={user.status === 'active' ? 'Désactiver' : 'Activer'}
                          >
                            {user.status === 'active' ? (
                              <XCircle className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform" />
                            ) : (
                              <CheckCircle className="w-4 h-4 text-green-600 group-hover:scale-110 transition-transform" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )
              ) : (
                adminsStatus === 'loading' ? (
                  renderLoadingState()
                ) : currentUsers.length === 0 ? (
                  renderEmptyState()
                ) : (
                  
                  currentUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#8B4513] to-[#D2691E] flex items-center justify-center text-white font-medium">
                            {user.first_name[0]}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.first_name} {user.last_name}
                            </div>
                            <div className="text-sm text-gray-500">{user.email}</div>
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {user.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{user.city}, {user.country}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${getRoleColor(user.role)}`}>
                          {user.role === 'custumer' ? 'Client' : 'Administrateur'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs ${getStatusActiveColor(user.status)}`}>
                          {getStatusActiveText(user.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs flex items-center gap-1 ${getStatusColor(user)}`}>
                          {getStatusIcon(user)}
                          {getStatusText(user)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          {user.status !== 'active' && (
                          <button 
                            className="p-1 hover:bg-blue-100 rounded-full group"
                            onClick={() => handleEdit(user)}
                            title="Éditer"
                          >
                            <Edit className="w-4 h-4 text-blue-500 group-hover:scale-110 transition-transform" />
                          </button>
                          )}
                          {!user.isVerified && (
                          <button 
                            className="p-1 hover:bg-red-100 rounded-full group"
                            onClick={() => handleDelete(user)}
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                          </button>
                          )}
                          <button 
                            className={`p-1 rounded-full group ${user.status === 'active' ? 'hover:bg-orange-100' : 'hover:bg-green-100'}`}
                            onClick={() => handleToggleActive(user)}
                            title={user.status === 'active' ? 'Désactiver' : 'Activer'}
                          >
                            {user.status === 'active' ? (
                              <XCircle className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform" />
                            ) : (
                              <CheckCircle className="w-4 h-4 text-green-600 group-hover:scale-110 transition-transform" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white px-6 py-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Page {currentPage} sur {totalPages} ({filteredUsers.length} résultat{filteredUsers.length > 1 ? 's' : ''})
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Première
              </button>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Précédente
              </button>
              <span className="px-3 py-2 text-sm text-gray-700">
                {currentPage}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Suivante
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage >= totalPages}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Dernière
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Modal d'ajout d'utilisateur */}
      {showAddUserModal && (
        <AddUserModal
          isOpen={showAddUserModal}
          onClose={() => setShowAddUserModal(false)}
          onSubmit={handleAddUser}
        />
      )}

      <EditUserModal
        isOpen={editModal.open}
        onClose={() => setEditModal({ open: false, user: null })}
        onSubmit={handleEditSubmit}
        user={editModal.user}
        isAdmin={activeTab === 'administrators'}
      />

      <ExitConfirmationModal
        isOpen={confirmModal.open}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        title={confirmModal.action === 'delete' ? 'Confirmer la suppression' : 'Confirmer l’activation/désactivation'}
        message={confirmModal.action === 'delete' ?
          "Voulez-vous vraiment supprimer cet utilisateur ? Cette action est irréversible." :
          confirmModal.user && confirmModal.user.status === 'active' ?
            "Voulez-vous vraiment désactiver cet utilisateur ?" :
            "Voulez-vous vraiment activer cet utilisateur ?"
        }
      />
    </div>
  );
};

export default Users;