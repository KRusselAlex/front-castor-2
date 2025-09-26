import { useState, useEffect, useCallback } from 'react';

/**
 * Hook pour gérer l'état des webhooks Neero
 */
export const useWebhookStatus = (paymentData) => {
  const [webhookStatus, setWebhookStatus] = useState('checking');
  const [lastWebhookUpdate, setLastWebhookUpdate] = useState(null);
  const [pollingActive, setPollingActive] = useState(false);

  // Vérifier le statut des webhooks
  const checkWebhookStatus = useCallback(async () => {
    try {
      // En réalité, vous pourriez faire un appel API pour vérifier le statut
      // Pour l'instant, on simule que les webhooks sont actifs
      setWebhookStatus('active');
      setLastWebhookUpdate(new Date());
    } catch (error) {
      console.error('Erreur lors de la vérification des webhooks:', error);
      setWebhookStatus('inactive');
    }
  }, []);

  // Démarrer le polling de fallback
  const startPolling = useCallback(() => {
    setPollingActive(true);
    console.log('🔄 Polling de fallback démarré (webhooks prioritaires)');
  }, []);

  // Arrêter le polling
  const stopPolling = useCallback(() => {
    setPollingActive(false);
    console.log('🛑 Polling de fallback arrêté');
  }, []);

  // Simuler la réception d'un webhook
  const simulateWebhookReceived = useCallback((event, data) => {
    console.log('🔔 Webhook reçu:', event, data);
    setLastWebhookUpdate(new Date());
    setWebhookStatus('active');
  }, []);

  useEffect(() => {
    if (paymentData?.providerReference) {
      checkWebhookStatus();
    }
  }, [paymentData?.providerReference, checkWebhookStatus]);

  return {
    webhookStatus,
    lastWebhookUpdate,
    pollingActive,
    checkWebhookStatus,
    startPolling,
    stopPolling,
    simulateWebhookReceived,
    isWebhookActive: webhookStatus === 'active',
    isPollingActive: pollingActive
  };
};
