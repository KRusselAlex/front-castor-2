/**
 * Utilitaire pour tester et valider la logique de statut des paiements
 * Aide à déboguer les problèmes de statut
 */

export const extractPaymentStatus = (responseData) => {
  const status = responseData.status || responseData.transaction?.status || responseData.payment?.status;
  
  return {
    status,
    hasStatus: !!status,
    statusType: typeof status,
    sources: {
      direct: responseData.status,
      transaction: responseData.transaction?.status,
      payment: responseData.payment?.status
    },
    responseStructure: {
      keys: Object.keys(responseData || {}),
      hasTransaction: !!responseData.transaction,
      hasPayment: !!responseData.payment,
      transactionKeys: responseData.transaction ? Object.keys(responseData.transaction) : [],
      paymentKeys: responseData.payment ? Object.keys(responseData.payment) : []
    }
  };
};

export const classifyPaymentStatus = (status) => {
  if (!status) return 'undefined';
  
  const statusLower = status.toLowerCase();
  
  if (['success', 'completed', 'approved'].includes(statusLower)) {
    return 'success';
  } else if (['failed', 'declined', 'rejected'].includes(statusLower)) {
    return 'failed';
  } else if (['cancelled', 'cancelled_by_user'].includes(statusLower)) {
    return 'cancelled';
  } else if (['expired', 'timeout', 'abandoned'].includes(statusLower)) {
    return 'expired';
  } else if (['pending', 'processing', 'initiated', 'awaiting_confirmation'].includes(statusLower)) {
    return 'pending';
  } else {
    return 'unknown';
  }
};

export const validatePaymentResponse = (responseData) => {
  const statusInfo = extractPaymentStatus(responseData);
  const classification = classifyPaymentStatus(statusInfo.status);
  
  return {
    isValid: statusInfo.hasStatus,
    status: statusInfo.status,
    classification,
    issues: [],
    recommendations: []
  };
};

// Fonction de test pour valider différents formats de réponse
export const testPaymentStatusExtraction = () => {
  const testCases = [
    {
      name: 'Format direct',
      data: { status: 'pending' },
      expected: 'pending'
    },
    {
      name: 'Format transaction',
      data: { transaction: { status: 'success' } },
      expected: 'success'
    },
    {
      name: 'Format payment',
      data: { payment: { status: 'failed' } },
      expected: 'failed'
    },
    {
      name: 'Format mixte',
      data: { 
        status: 'processing',
        transaction: { status: 'success' },
        payment: { status: 'failed' }
      },
      expected: 'processing' // Prend le premier trouvé
    },
    {
      name: 'Aucun statut',
      data: { amount: 1000, currency: 'XAF' },
      expected: undefined
    }
  ];
  
  console.log('🧪 Test de l\'extraction des statuts de paiement:');
  
  testCases.forEach(testCase => {
    const result = extractPaymentStatus(testCase.data);
    const passed = result.status === testCase.expected;
    
    console.log(`${passed ? '✅' : '❌'} ${testCase.name}:`, {
      expected: testCase.expected,
      actual: result.status,
      passed
    });
    
    if (!passed) {
      console.log('  Détails:', result);
    }
  });
};

export default {
  extractPaymentStatus,
  classifyPaymentStatus,
  validatePaymentResponse,
  testPaymentStatusExtraction
};
