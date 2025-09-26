import React, { useState } from 'react';
import OTPInput from '../common/OTPInput';

const OTPDemo = () => {
  const [otpValue, setOtpValue] = useState('');
  const [isComplete, setIsComplete] = useState(false);

  const handleComplete = (code) => {
    setIsComplete(true);
    console.log('Code OTP complet:', code);
  };

  const resetOTP = () => {
    setOtpValue('');
    setIsComplete(false);
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
        Démonstration OTP Input
      </h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Code de vérification (6 caractères alphanumériques)
          </label>
          <OTPInput
            length={6}
            value={otpValue}
            onChange={setOtpValue}
            onComplete={handleComplete}
            className="mt-2"
          />
        </div>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            Code saisi: <span className="font-mono font-bold">{otpValue || 'Aucun'}</span>
          </p>
          {isComplete && (
            <p className="text-green-600 font-medium mt-2">
              ✅ Code complet ! ({otpValue})
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={resetOTP}
            className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
          >
            Réinitialiser
          </button>
                  <button
          onClick={() => setOtpValue('ABC123')}
          className="flex-1 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
        >
          Remplir ABC123
        </button>
        </div>

        <div className="text-xs text-gray-500 text-center">
          <p>Fonctionnalités :</p>
          <ul className="mt-1 space-y-1">
            <li>• Navigation automatique entre les inputs</li>
            <li>• Support du copier-coller</li>
            <li>• Gestion des touches fléchées et backspace</li>
            <li>• Validation en temps réel</li>
            <li>• Auto-submit quand complet</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default OTPDemo;
