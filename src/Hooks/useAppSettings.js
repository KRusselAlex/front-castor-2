import { useState, useEffect } from 'react';
import { appSettingsService } from '../services/appSettingsService';

export const useAppSettings = () => {
  const [appSettings, setAppSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadAppSettings = async () => {
      try {
        setLoading(true);
        setError(null);
        const settings = await appSettingsService.getAppSettings();
        setAppSettings(settings);
      } catch (err) {
        console.error('Erreur lors du chargement des paramètres:', err);
        setError(err);
        // Ne pas bloquer l'application si les paramètres ne peuvent pas être chargés
        // Les paramètres ne sont pas critiques pour le fonctionnement de base
      } finally {
        setLoading(false);
      }
    };

    loadAppSettings();
  }, []);

  return { appSettings, loading, error };
};
