import './Headers.css';
import React, { useState } from 'react';

const CountrySelector = () => {
  const [country, setCountry] = useState('US');
  const [showOptions, setShowOptions] = useState(false);

  const handleCountryChange = (event) => {
    setCountry(event.target.value);
  };

  const handleShowOptions = () => {
    setShowOptions(!showOptions);
  };

  return (
    <div className="relative inline-block">
      <button
        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        onClick={handleShowOptions}
      >
        {country}
        <svg
          aria-hidden="true"
          focusable="false"
          role="presentation"
          className="icon icon-caret ml-2"
          viewBox="0 0 10 6"
        >
          <path
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M9.354.646a.5.5 0 00-.708 0L5 4.293 1.354.646a.5.5 0 00-.708.708l4 4a.5.5 0 00.708 0l4-4a.5.5 0 000-.708z"
            fill="currentColor"
          />
        </svg>
      </button>
      {showOptions && (
        <ul
          className="absolute top-full left-0 w-full bg-white border border-gray-300 rounded-md shadow-sm py-2"
        >
          <li>
            <a
              className="block py-2 px-4 hover:bg-gray-100"
              onClick={handleCountryChange}
              value="CA"
            >
              Canada (CAD)
            </a>
          </li>
          <li>
            <a
              className="block py-2 px-4 hover:bg-gray-100"
              onClick={handleCountryChange}
              value="GB"
            >
              United Kingdom (GBP)
            </a>
          </li>
          <li>
            <a
              className="block py-2 px-4 hover:bg-gray-100"
              onClick={handleCountryChange}
              value="US"
            >
              United States (USD)
            </a>
          </li>
        </ul>
      )}
    </div>
  );
};

export default CountrySelector;