import React from "react";

const EmptyState = () => {
  return (
    <div className="flex flex-col items-center justify-center h-80">
      <h2 className="text-2xl font-bold text-gray-700 mb-4">
        No Products Available
      </h2>
      <p className="text-gray-500 text-center">
        Check back later or explore other categories.
      </p>
      <img
        src="https://via.placeholder.com/300x200?text=No+Products"
        alt="No products available"
        className="w-64 h-40 object-cover mt-4"
      />
    </div>
  );
};

export default EmptyState;
