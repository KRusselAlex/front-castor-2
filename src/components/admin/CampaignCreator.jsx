import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { newsletterService } from '../../services/newsletterService';
import { toast } from 'react-toastify';
import {
  FaEnvelope,
  FaUsers,
  FaFilter,
  FaPlay,
  FaEye,
  FaSave,
  FaTimes,
  FaEdit,
  FaPalette,
  FaMagic
} from 'react-icons/fa';

const CampaignCreator = ({ onCampaignSent }) => {
  const [campaignData, setCampaignData] = useState({
    subject: '',
    content: '',
    filters: {
      source: '',
      tags: []
    },
    testMode: false
  });

  const [campaignStats, setCampaignStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [availableSources, setAvailableSources] = useState([]);
  const [showTemplates, setShowTemplates] = useState(false);

  // Templates d'emails basés sur vos vraies fonctionnalités
  const emailTemplates = {
    vierge: {
      subject: '',
      content: ''
    },
    livraison: {
      subject: '🚚 Livraison gratuite dès 25 000 FCFA - LeCastor',
      content: `
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2c5aa0; margin: 0;">🚚 Livraison Gratuite LeCastor</h1>
          <p style="color: #666; margin: 5px 0; font-size: 18px;">Profitez de nos conditions de livraison exceptionnelles</p>
        </div>
        
        <div style="background: linear-gradient(135deg, #2c5aa0 0%, #4a90e2 100%); color: white; padding: 30px; border-radius: 15px; text-align: center; margin: 20px 0;">
          <h2 style="margin: 0; font-size: 28px;">🎯 Livraison Standard GRATUITE</h2>
          <p style="font-size: 20px; margin: 10px 0;">Dès 25 000 FCFA d'achat</p>
          <div style="background: white; color: #2c5aa0; padding: 15px; border-radius: 10px; display: inline-block; margin: 15px 0;">
            <span style="font-size: 24px; font-weight: bold;">2-3 jours ouvrés</span>
          </div>
          <p style="margin: 15px 0;">Livraison à domicile ou en point relais</p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin: 20px 0;">
          <h3 style="color: #2c5aa0; margin-top: 0;">📦 Nos options de livraison</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 15px 0;">
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #2c5aa0;">
              <h4 style="color: #2c5aa0; margin: 0 0 10px 0;">🚚 Livraison Standard</h4>
              <p style="margin: 0; font-size: 14px;">2-3 jours ouvrés</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Gratuit dès 25 000 FCFA</strong></p>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; border-left: 4px solid #ff6b6b;">
              <h4 style="color: #ff6b6b; margin: 0 0 10px 0;">⚡ Livraison Express</h4>
              <p style="margin: 0; font-size: 14px;">24h ouvrées</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>3 000 FCFA</strong></p>
            </div>
          </div>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="#" style="background: linear-gradient(45deg, #2c5aa0, #4a90e2); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-size: 18px; font-weight: bold; display: inline-block;">
            🛒 Commander maintenant
          </a>
        </div>
      `
    },
    retours: {
      subject: '🔄 Retours gratuits sous 30 jours - LeCastor',
      content: `
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2c5aa0; margin: 0;">🔄 Retours Faciles LeCastor</h1>
          <p style="color: #666; margin: 5px 0; font-size: 18px;">Satisfaction garantie ou remboursé</p>
        </div>
        
        <div style="background: linear-gradient(45deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 30px; border-radius: 15px; text-align: center; margin: 20px 0;">
          <h2 style="margin: 0; font-size: 28px;">⏰ Retours sous 30 jours</h2>
          <p style="font-size: 20px; margin: 10px 0;">100% gratuit et sans question</p>
          <div style="background: white; color: #ff6b6b; padding: 15px; border-radius: 10px; display: inline-block; margin: 15px 0;">
            <span style="font-size: 24px; font-weight: bold;">Aucun frais caché</span>
          </div>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin: 20px 0;">
          <h3 style="color: #2c5aa0; margin-top: 0;">📋 Processus de retour simplifié</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 15px 0;">
            <div style="background: white; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="background: #2c5aa0; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px auto; font-weight: bold;">1</div>
              <p style="margin: 0; font-size: 14px;"><strong>Connectez-vous</strong> à votre compte</p>
            </div>
            <div style="background: white; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="background: #2c5aa0; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px auto; font-weight: bold;">2</div>
              <p style="margin: 0; font-size: 14px;"><strong>Sélectionnez</strong> les articles</p>
            </div>
            <div style="background: white; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="background: #2c5aa0; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px auto; font-weight: bold;">3</div>
              <p style="margin: 0; font-size: 14px;"><strong>Imprimez</strong> l'étiquette</p>
            </div>
            <div style="background: white; padding: 15px; border-radius: 8px; text-align: center;">
              <div style="background: #2c5aa0; color: white; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px auto; font-weight: bold;">4</div>
              <p style="margin: 0; font-size: 14px;"><strong>Déposez</strong> en point relais</p>
            </div>
          </div>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="#" style="background: linear-gradient(45deg, #ff6b6b, #ee5a24); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-size: 18px; font-weight: bold; display: inline-block;">
            📦 Initier un retour
          </a>
        </div>
      `
    },
    paiement: {
      subject: '💳 Paiement 100% sécurisé - LeCastor',
      content: `
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #2c5aa0; margin: 0;">💳 Paiement Sécurisé LeCastor</h1>
          <p style="color: #666; margin: 5px 0; font-size: 18px;">Transactions protégées et méthodes de paiement flexibles</p>
        </div>
        
        <div style="background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; border-radius: 15px; text-align: center; margin: 20px 0;">
          <h2 style="margin: 0; font-size: 28px;">🔒 100% Sécurisé</h2>
          <p style="font-size: 20px; margin: 10px 0;">Vos données sont protégées</p>
          <div style="background: white; color: #28a745; padding: 15px; border-radius: 10px; display: inline-block; margin: 15px 0;">
            <span style="font-size: 24px; font-weight: bold;">SSL 256-bit</span>
          </div>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 25px; border-radius: 10px; margin: 20px 0;">
          <h3 style="color: #2c5aa0; margin-top: 0;">💳 Méthodes de paiement acceptées</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 15px 0;">
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; border: 2px solid #e9ecef;">
              <h4 style="color: #2c5aa0; margin: 0 0 10px 0;">🏦 Cartes bancaires</h4>
              <p style="margin: 0; font-size: 14px;">Visa, Mastercard, American Express</p>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">Paiement en 1, 3 ou 6 fois</p>
            </div>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: center; border: 2px solid #e9ecef;">
              <h4 style="color: #2c5aa0; margin: 0 0 10px 0;">📱 Mobile Money</h4>
              <p style="margin: 0; font-size: 14px;">MTN Mobile Money, Orange Money</p>
              <p style="margin: 5px 0; font-size: 12px; color: #666;">Paiement instantané</p>
            </div>
          </div>
        </div>
        
        <div style="background: linear-gradient(45deg, #2c5aa0, #4a90e2); color: white; padding: 25px; border-radius: 15px; text-align: center; margin: 20px 0;">
          <h3 style="margin-top: 0;">🎁 Offre spéciale</h3>
          <p>Paiement en 3 fois sans frais sur toute commande supérieure à 50 000 FCFA</p>
          <p style="font-size: 18px; font-weight: bold;">Code: PAIEMENT3X</p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="#" style="background: linear-gradient(45deg, #28a745, #20c997); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-size: 18px; font-weight: bold; display: inline-block;">
            🛒 Commander en toute sécurité
          </a>
        </div>
      `
    }
  };

  useEffect(() => {
    fetchCampaignStats();
    
    // Charger le template personnalisé sauvegardé s'il existe
    const savedTemplate = localStorage.getItem('customNewsletterTemplate');
    if (savedTemplate) {
      try {
        const template = JSON.parse(savedTemplate);
        setCampaignData(prev => ({
          ...prev,
          subject: template.subject || '',
          content: template.content || ''
        }));
      } catch (error) {
        console.error('Erreur lors du chargement du template personnalisé:', error);
        // Le formulaire reste vide en cas d'erreur
      }
    }
    // Le formulaire démarre vide par défaut
  }, []);

  const fetchCampaignStats = async () => {
    try {
      const stats = await newsletterService.getCampaignStats();
      setCampaignStats(stats);
      
      // Extraire les tags et sources disponibles
      if (stats.byTags) {
        setAvailableTags(Object.keys(stats.byTags));
      }
      if (stats.bySource) {
        setAvailableSources(Object.keys(stats.bySource));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    }
  };

  // Fonction pour appliquer un template
  const applyTemplate = (templateKey) => {
    const template = emailTemplates[templateKey];
    if (template) {
      setCampaignData(prev => ({
        ...prev,
        subject: template.subject,
        content: template.content
      }));
      setShowTemplates(false);
      toast.success(`Template "${templateKey}" appliqué avec succès !`);
    }
  };

  // Fonction pour personnaliser un template
  const customizeTemplate = (templateKey) => {
    const template = emailTemplates[templateKey];
    if (template) {
      setCampaignData(prev => ({
        ...prev,
        subject: template.subject,
        content: template.content
      }));
      setShowTemplates(false);
      toast.success(`Template "${templateKey}" personnalisé et prêt à modifier !`);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setCampaignData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setCampaignData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const handleTagToggle = (tag) => {
    const currentTags = campaignData.filters.tags;
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag)
      : [...currentTags, tag];
    
    handleInputChange('filters.tags', newTags);
  };

  const handleSendCampaign = async () => {
    if (!campaignData.subject.trim() || !campaignData.content.trim()) {
      toast.error('Veuillez remplir le sujet et le contenu de la campagne');
      return;
    }

    setLoading(true);

    try {
      const result = await newsletterService.sendCampaign(campaignData);
      
      toast.success(result.message);
      
      // Réinitialiser le formulaire
      setCampaignData({
        subject: '',
        content: '',
        filters: {
          source: '',
          tags: []
        },
        testMode: false
      });

      // Notifier le composant parent
      if (onCampaignSent) {
        onCampaignSent();
      }

      // Rafraîchir les statistiques
      fetchCampaignStats();
      
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la campagne:', error);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Erreur lors de l\'envoi de la campagne');
      }
    } finally {
      setLoading(false);
    }
  };

  const getTargetCount = () => {
    if (!campaignStats) return 0;
    
    let count = campaignStats.activeSubscribers;
    
    if (campaignData.filters.source && campaignStats.bySource[campaignData.filters.source]) {
      count = Math.min(count, campaignStats.bySource[campaignData.filters.source]);
    }
    
    if (campaignData.filters.tags.length > 0) {
      const tagCounts = campaignData.filters.tags.map(tag => campaignStats.byTags[tag] || 0);
      count = Math.min(count, Math.max(...tagCounts));
    }
    
    return count;
  };

  if (previewMode) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-lg p-6"
      >
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">Aperçu de la campagne</h3>
          <button
            onClick={() => setPreviewMode(false)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <FaTimes className="w-4 h-4" />
            Fermer l'aperçu
          </button>
        </div>

        <div className="border border-gray-200 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-gray-800 mb-2">Sujet :</h4>
          <p className="text-gray-600 mb-4">{campaignData.subject}</p>
          
          <h4 className="font-semibold text-gray-800 mb-2">Contenu :</h4>
          <div 
            className="text-gray-600 prose max-w-none"
            dangerouslySetInnerHTML={{ __html: campaignData.content }}
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => setPreviewMode(false)}
            className="px-4 py-2 bg-gradient-to-r from-[#6B7280] to-[#9CA3AF] text-white rounded-lg hover:from-[#4B5563] hover:to-[#6B7280] transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
          >
            Retour à l'édition
          </button>
          <button
            onClick={handleSendCampaign}
            disabled={loading}
            className="px-6 py-2 bg-gradient-to-r from-[#8B4513] to-[#D2691E] text-white rounded-lg hover:from-[#A0522D] hover:to-[#CD853F] disabled:opacity-50 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
          >
            {loading ? 'Envoi...' : 'Envoyer la campagne'}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-lg p-6"
    >
      <div className="flex items-center gap-3 mb-6">
        <FaEnvelope className="w-6 h-6 text-blue-600" />
        <h3 className="text-xl font-bold text-gray-800">Créer une campagne newsletter</h3>
      </div>

      {/* Statistiques rapides */}
      {campaignStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <FaUsers className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600">Total abonnés</p>
                <p className="text-xl font-bold text-blue-800">{campaignStats.totalSubscribers}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <FaEnvelope className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600">Abonnés actifs</p>
                <p className="text-xl font-bold text-green-800">{campaignStats.activeSubscribers}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <FaUsers className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm text-purple-600">Nouveaux (30j)</p>
                <p className="text-xl font-bold text-purple-800">{campaignStats.recentSubscriptions}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-orange-50 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <FaFilter className="w-5 h-5 text-orange-600" />
              <div>
                <p className="text-sm text-orange-600">Cible actuelle</p>
                <p className="text-xl font-bold text-orange-800">{getTargetCount()}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulaire principal */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sélection de templates */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                <FaMagic className="w-4 h-4 text-blue-600" />
                Templates d'emails
              </h4>
              <button
                onClick={() => setShowTemplates(!showTemplates)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                {showTemplates ? 'Masquer' : 'Voir les templates'}
              </button>
            </div>
            
                         {showTemplates && (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                 <div className="bg-white p-3 rounded-lg border border-gray-200">
                   <h5 className="font-medium text-gray-800 mb-2">📝 Vierge</h5>
                   <p className="text-xs text-gray-600 mb-2">Partir de zéro</p>
                   <div className="flex gap-2">
                     <button
                       onClick={() => applyTemplate('vierge')}
                       className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200"
                     >
                       Appliquer
                     </button>
                     <button
                       onClick={() => customizeTemplate('vierge')}
                       className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                     >
                       Personnaliser
                     </button>
                   </div>
                 </div>
                 
                 <div className="bg-white p-3 rounded-lg border border-gray-200">
                   <h5 className="font-medium text-gray-800 mb-2">🚚 Livraison</h5>
                   <p className="text-xs text-gray-600 mb-2">Livraison gratuite dès 25k FCFA</p>
                   <div className="flex gap-2">
                     <button
                       onClick={() => applyTemplate('livraison')}
                       className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                     >
                       Appliquer
                     </button>
                     <button
                       onClick={() => customizeTemplate('livraison')}
                       className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                     >
                       Personnaliser
                     </button>
                   </div>
                 </div>
                 
                 <div className="bg-white p-3 rounded-lg border border-gray-200">
                   <h5 className="font-medium text-gray-800 mb-2">🔄 Retours</h5>
                   <p className="text-xs text-gray-600 mb-2">Retours gratuits sous 30 jours</p>
                   <div className="flex gap-2">
                     <button
                       onClick={() => applyTemplate('retours')}
                       className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                     >
                       Appliquer
                     </button>
                     <button
                       onClick={() => customizeTemplate('retours')}
                       className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                     >
                       Personnaliser
                     </button>
                   </div>
                 </div>
                 
                 <div className="bg-white p-3 rounded-lg border border-gray-200">
                   <h5 className="font-medium text-gray-800 mb-2">💳 Paiement</h5>
                   <p className="text-xs text-gray-600 mb-2">Paiement 100% sécurisé</p>
                   <div className="flex gap-2">
                     <button
                       onClick={() => applyTemplate('paiement')}
                       className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                     >
                       Appliquer
                     </button>
                     <button
                       onClick={() => customizeTemplate('paiement')}
                       className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded hover:bg-green-200"
                     >
                       Personnaliser
                     </button>
                   </div>
                 </div>
               </div>
             )}
          </div>

          {/* Sujet */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sujet de l'email *
            </label>
            <input
              type="text"
              value={campaignData.subject}
              onChange={(e) => handleInputChange('subject', e.target.value)}
              placeholder="Ex: Nouveautés de la semaine - 20% de réduction !"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Contenu */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Contenu de l'email *
              </label>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>💡 Utilisez du HTML pour un design avancé</span>
              </div>
            </div>
            <textarea
              value={campaignData.content}
              onChange={(e) => handleInputChange('content', e.target.value)}
              placeholder="Rédigez votre contenu ici. Vous pouvez utiliser du HTML pour un design professionnel."
              rows={15}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            />
            <div className="mt-2 text-xs text-gray-500">
              <p><strong>HTML supporté :</strong> &lt;div&gt;, &lt;h1&gt;-&lt;h6&gt;, &lt;p&gt;, &lt;span&gt;, &lt;strong&gt;, &lt;em&gt;, &lt;a&gt;, &lt;ul&gt;, &lt;li&gt;, &lt;img&gt;</p>
              <p><strong>CSS inline :</strong> style="color: #2c5aa0; background: #f8f9fa; padding: 20px;"</p>
            </div>
          </div>
        </div>

        {/* Filtres et options */}
        <div className="space-y-6">
          {/* Filtres */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FaFilter className="w-4 h-4" />
              Filtres de ciblage
            </h4>

            {/* Source */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source
              </label>
              <select
                value={campaignData.filters.source}
                onChange={(e) => handleInputChange('filters.source', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Toutes les sources</option>
                {availableSources.map(source => (
                  <option key={source} value={source}>
                    {source} ({campaignStats?.bySource[source] || 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tags
              </label>
              <div className="space-y-2">
                {availableTags.map(tag => (
                  <label key={tag} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={campaignData.filters.tags.includes(tag)}
                      onChange={() => handleTagToggle(tag)}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">
                      {tag} ({campaignStats?.byTags[tag] || 0})
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold text-gray-800 mb-4">Options</h4>
            
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={campaignData.testMode}
                onChange={(e) => handleInputChange('testMode', e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Mode test (envoi à un seul email)</span>
            </label>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button
              onClick={() => setPreviewMode(true)}
              className="w-full px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
            >
              <FaEye className="w-4 h-4" />
              Aperçu
            </button>
            
            <button
              onClick={() => {
                // Vider le formulaire
                setCampaignData({
                  subject: '',
                  content: '',
                  filters: {
                    source: '',
                    tags: []
                  },
                  testMode: false
                });
                toast.success('Formulaire vidé !');
              }}
              className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
            >
              <FaTimes className="w-4 h-4" />
              Vider le formulaire
            </button>
            
            <button
              onClick={handleSendCampaign}
              disabled={loading || !campaignData.subject.trim() || !campaignData.content.trim()}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Envoi...
                </>
              ) : (
                <>
                  <FaPlay className="w-4 h-4" />
                  {campaignData.testMode ? 'Envoyer en test' : 'Envoyer la campagne'}
                </>
              )}
            </button>

            <button
              onClick={() => {
                // Sauvegarder le template personnalisé
                const customTemplate = {
                  subject: campaignData.subject,
                  content: campaignData.content
                };
                localStorage.setItem('customNewsletterTemplate', JSON.stringify(customTemplate));
                toast.success('Template personnalisé sauvegardé !');
              }}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <FaSave className="w-4 h-4" />
              Sauvegarder comme template
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CampaignCreator;
