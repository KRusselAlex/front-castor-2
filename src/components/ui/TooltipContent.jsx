import React from 'react';
import { motion } from 'framer-motion';

const TooltipContent = React.forwardRef(({ 
  children, 
  side = 'top', 
  align = 'center',
  className = '',
  ...props 
}, ref) => {
  const getArrowPosition = () => {
    switch (side) {
      case 'top':
        return 'bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full';
      case 'bottom':
        return 'top-0 left-1/2 transform -translate-x-1/2 -translate-y-full';
      case 'left':
        return 'right-0 top-1/2 transform translate-x-full -translate-y-1/2';
      case 'right':
        return 'left-0 top-1/2 transform -translate-x-full -translate-y-1/2';
      default:
        return 'bottom-0 left-1/2 transform -translate-x-1/2 translate-y-full';
    }
  };

  const getArrowRotation = () => {
    switch (side) {
      case 'top':
        return 'rotate-45';
      case 'bottom':
        return 'rotate-45';
      case 'left':
        return 'rotate-45';
      case 'right':
        return 'rotate-45';
      default:
        return 'rotate-45';
    }
  };

  return (
    <motion.div
      ref={ref}
      initial={{ 
        opacity: 0, 
        scale: 0.95,
        y: side === 'top' ? 4 : side === 'bottom' ? -4 : 0,
        x: side === 'left' ? 4 : side === 'right' ? -4 : 0
      }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        y: 0,
        x: 0
      }}
      exit={{ 
        opacity: 0, 
        scale: 0.95,
        y: side === 'top' ? 4 : side === 'bottom' ? -4 : 0,
        x: side === 'left' ? 4 : side === 'right' ? -4 : 0
      }}
      transition={{
        duration: 0.15,
        ease: [0.4, 0, 0.2, 1]
      }}
      className={`${className}`}
      {...props}
    >
      <div className="relative">
        <div className="px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg border border-gray-700 max-w-xs">
          {children}
          {/* Flèche du tooltip */}
          <div 
            className={`absolute w-2 h-2 bg-gray-900 border-l border-b border-gray-700 ${getArrowPosition()} ${getArrowRotation()}`}
          />
        </div>
      </div>
    </motion.div>
  );
});

TooltipContent.displayName = 'TooltipContent';

export default TooltipContent;
