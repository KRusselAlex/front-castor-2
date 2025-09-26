import React from "react";

function Loader() {
  return (
    <div
      role="status"
      className="flex justify-center items-center min-h-screen bg-white/60 backdrop-blur-sm"
    >
      <svg
        aria-hidden="true"
        className="w-16 h-16 animate-spin text-primary"
        viewBox="0 0 50 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          className="opacity-20"
          cx="25"
          cy="25"
          r="20"
          stroke="currentColor"
          strokeWidth="6"
        />
        <path
          d="M45 25a20 20 0 1 1-20-20"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          className="opacity-80"
        />
      </svg>
      <span className="sr-only">Chargement...</span>
    </div>
  );
}

export default Loader;
