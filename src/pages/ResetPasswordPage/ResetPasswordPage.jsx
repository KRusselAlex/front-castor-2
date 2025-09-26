import React from 'react';
import ResetPasswordForm from '../../components/auth/ResetPasswordForm';
import './ResetPasswordPage.css';

const ResetPasswordPage = () => {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center px-4">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating circles */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl floating-circle"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-indigo-400/20 to-pink-400/20 rounded-full blur-3xl pulse-glow"></div>
        <div className="absolute top-1/2 left-1/4 w-48 h-48 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-full blur-3xl floating-circle" style={{ animationDelay: '2s' }}></div>
        
        {/* Geometric shapes */}
        <div className="absolute top-32 right-32 w-24 h-24 bg-gradient-to-r from-blue-500/30 to-purple-500/30 transform rotate-45 rounded-lg"></div>
        <div className="absolute bottom-32 left-32 w-16 h-16 bg-gradient-to-r from-indigo-500/30 to-pink-500/30 transform -rotate-12 rounded-full"></div>
        <div className="absolute top-1/3 right-1/4 w-20 h-20 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 transform rotate-12 rounded-lg"></div>
        
        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgba(156, 146, 172, 0.1) 1px, transparent 0)`,
            backgroundSize: '20px 20px'
          }}></div>
        </div>
        
        {/* Wave effect at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white/20 to-transparent"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 form-enter">
        <ResetPasswordForm />
      </div>
      
      {/* Brand watermark */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center">
        <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          LeCastor
        </div>
        <div className="text-sm text-gray-500 mt-1">
          Votre plateforme e-commerce de confiance
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
