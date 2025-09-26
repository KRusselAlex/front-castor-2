import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const OTPInput = ({ 
  length = 6, 
  value = '', 
  onChange, 
  onComplete, 
  disabled = false,
  error = false,
  className = ''
}) => {
  const [otp, setOtp] = useState(new Array(length).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRefs = useRef([]);

  useEffect(() => {
    // Initialiser avec la valeur externe si fournie
    if (value && value.length === length) {
      setOtp(value.split(''));
    }
  }, [value, length]);

  useEffect(() => {
    // Focus sur le premier input vide
    const firstEmptyIndex = otp.findIndex(digit => digit === '');
    if (firstEmptyIndex !== -1) {
      setActiveIndex(firstEmptyIndex);
    }
  }, [otp]);

  const focusInput = (index) => {
    if (inputRefs.current[index]) {
      inputRefs.current[index].focus();
      setActiveIndex(index);
    }
  };

  const handleChange = (index, digit) => {
    // Accepter les chiffres et les lettres (alphanumérique)
    if (!/^[0-9A-Za-z]$/.test(digit) && digit !== '') return;

    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Notifier le parent
    const otpString = newOtp.join('');
    onChange?.(otpString);

    // Vérifier si c'est complet
    if (otpString.length === length) {
      onComplete?.(otpString);
    }

    // Navigation automatique
    if (digit !== '' && index < length - 1) {
      focusInput(index + 1);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (otp[index] !== '') {
        // Effacer le chiffre actuel
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
        onChange?.(newOtp.join(''));
      } else if (index > 0) {
        // Aller à l'input précédent et l'effacer
        focusInput(index - 1);
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
        onChange?.(newOtp.join(''));
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      focusInput(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      focusInput(index + 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').replace(/[^0-9A-Za-z]/g, '');
    
    if (pastedData.length <= length) {
      const newOtp = [...otp];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);
      onChange?.(newOtp.join(''));
      
      // Focus sur le prochain input vide ou le dernier
      const nextIndex = Math.min(pastedData.length, length - 1);
      focusInput(nextIndex);
    }
  };

  return (
    <div className={`flex gap-2 justify-center ${className}`}>
      {otp.map((digit, index) => (
        <motion.div
          key={index}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          className="relative"
        >
                      <input
              ref={(el) => (inputRefs.current[index] = el)}
              type="text"
              inputMode="text"
              pattern="[0-9A-Za-z]*"
              maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={() => setActiveIndex(index)}
            disabled={disabled}
            className={`
              w-12 h-12 text-center text-xl font-bold border-2 rounded-lg transition-all duration-200
              ${error 
                ? 'border-red-500 bg-red-50 text-red-700' 
                : activeIndex === index 
                  ? 'border-primary bg-primary/5 text-primary' 
                  : 'border-gray-300 bg-white text-gray-700'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-text'}
              focus:outline-none focus:ring-2 focus:ring-primary/20
            `}
          />
          
          {/* Indicateur de focus actif */}
          {activeIndex === index && !disabled && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-primary rounded-full"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default OTPInput;
