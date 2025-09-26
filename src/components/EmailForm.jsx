import React, { useState, useEffect } from 'react';
import { Mail, Send, X } from 'lucide-react';

const EmailForm = ({ onSubmit, onCancel, loading, clientEmail }) => {
  const [formData, setFormData] = useState({
    to: clientEmail || '',
    subject: 'Votre commande - Le Castor',
    message: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (clientEmail) {
      setFormData(prev => ({ ...prev, to: clientEmail }));
    }
  }, [clientEmail]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Effacer l'erreur quand l'utilisateur commence à taper
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.to.trim()) {
      newErrors.to = 'L\'adresse email est requise';
    } else if (!/\S+@\S+\.\S+/.test(formData.to)) {
      newErrors.to = 'L\'adresse email n\'est pas valide';
    }
    
    if (!formData.subject.trim()) {
      newErrors.subject = 'Le sujet est requis';
    }
    
    if (!formData.message.trim()) {
      newErrors.message = 'Le message est requis';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Destinataire */}
      <div>
        <label htmlFor="to" className="block text-base font-medium text-gray-700 mb-1">
          Destinataire
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Mail className="h-5 w-5 text-primary" />
          </div>
          <input
            type="email"
            id="to"
            name="to"
            value={formData.to}
            onChange={handleChange}
            className={`block w-full pl-12 pr-4 py-2 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${
              errors.to ? 'border-red-300' : 'border-gray-300 hover:border-primary/50'
            }`}
            placeholder="client@example.com"
            disabled={loading}
          />
        </div>
        {errors.to && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <X className="h-4 w-4" />
            {errors.to}
          </p>
        )}
      </div>

      {/* Sujet */}
      <div>
        <label htmlFor="subject" className="block text-base font-medium text-gray-700 mb-1">
          Sujet
        </label>
        <input
          type="text"
          id="subject"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          className={`block w-full px-4 py-2 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors ${
            errors.subject ? 'border-red-300' : 'border-gray-300 hover:border-primary/50'
          }`}
          placeholder="Sujet de votre email"
          disabled={loading}
        />
        {errors.subject && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <X className="h-4 w-4" />
            {errors.subject}
          </p>
        )}
      </div>

      {/* Message */}
      <div>
        <label htmlFor="message" className="block text-base font-medium text-gray-700 mb-1">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={8}
          value={formData.message}
          onChange={handleChange}
          className={`block w-full px-4 py-2 border-2 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors resize-none ${
            errors.message ? 'border-red-300' : 'border-gray-300 hover:border-primary/50'
          }`}
          placeholder="Tapez votre message ici..."
          disabled={loading}
        />
        {errors.message && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <X className="h-4 w-4" />
            {errors.message}
          </p>
        )}
      </div>

      {/* Boutons d'action en bas du sheet */}
      <div className="pt-4 border-t border-gray-200">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white inline mr-2"></div>
                Envoi en cours...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 inline mr-2" />
                Envoyer l'email
              </>
            )}
          </button>
        </div>
        
        {/* Note informative */}
        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
          <p className="text-xs text-blue-700 text-center">
            <strong>Note :</strong> Ce formulaire permet de préparer le contenu de l'email. 
            Pour l'envoi effectif, l'administrateur doit se connecter à son serveur de messagerie 
            pour gérer les emails.
          </p>
        </div>
      </div>
    </form>
  );
};

export default EmailForm;
