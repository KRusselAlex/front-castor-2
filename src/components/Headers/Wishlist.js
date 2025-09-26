import './Headers.css';
import React, { useState } from 'react';

const Wishlist = () => {
  const [showWishlist, setShowWishlist] = useState(false);

  const handleShowWishlist = () => {
    setShowWishlist(!showWishlist);
  };

  return (
    <div className="relative inline-block">
      <button
        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        onClick={handleShowWishlist}
      >
        Wishlist
      </button>
      {showWishlist && (
        <ul
          className="absolute top-full left-0 w-full bg-white border border-gray-300 rounded-md shadow-sm py-2"
        >
          <li>
            <a className="block py-2 px-4 hover:bg-gray-100">Voir ma liste d'envies</a>
          </li>
          <li>
            <a className="block py-2 px-4 hover:bg-gray-100">Gérer mes listes</a>
          </li>
        </ul>
      )}
    </div>
  );
};

export default Wishlist;
