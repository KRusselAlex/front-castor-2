import { ChevronDown } from 'lucide-react';
import './Headers.css';
import React, { useState, useEffect, useRef } from 'react';

const LanguageSelector = () => {
  const [language, setLanguage] = useState('EN');
  const [showOptions, setShowOptions] = useState(false);
  const dropdownRef = useRef(null);

  const handleLanguageChange = (event) => {
    setLanguage(event.target.getAttribute('value'));
    setShowOptions(false);
  };

  const handleShowOptions = () => {
    setShowOptions(!showOptions);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowOptions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative inline-block z-10"  ref={dropdownRef}>
      <button
        className="py-2 px-4 rounded-md shadow-sm text-sm sm:text-base flex place-items-center"
        onClick={handleShowOptions}
      >
        <span className="sm:hidden">{language}</span>
        <span className="hidden sm:inline-block">
          {language === 'en' ? 'English' : 'Français'}
        </span>
        <ChevronDown className="w-4 h-4" />
      </button>
      {showOptions && (
        <ul className="absolute top-full left-0 w-25 sm:w-25 bg-white border border-gray-300 rounded-md shadow-sm py-2 mt-1 text-sm sm:text-base">
          <li>
            <a
              className="block py-2 px-4 hover:bg-gray-100"
              onClick={handleLanguageChange}
              value="EN"
            >
              English
            </a>
          </li>
          <li>
            <a
              className="block py-2 px-4 hover:bg-gray-100"
              onClick={handleLanguageChange}
              value="FR"
            >
              Français
            </a>
          </li>
        </ul>
      )}
    </div>
  );
};

export default LanguageSelector;