import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const Tooltip = ({ 
  children, 
  content, 
  side = 'top', 
  align = 'center',
  delayDuration = 200,
  className = '',
  disabled = false
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    if (disabled) return;
    
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
    }, delayDuration);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
  };

  const updatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    
    let x = 0;
    let y = 0;

    // Calcul de la position horizontale
    switch (align) {
      case 'start':
        x = triggerRect.left;
        break;
      case 'center':
        x = triggerRect.left + (triggerRect.width / 2) - (tooltipRect.width / 2);
        break;
      case 'end':
        x = triggerRect.right - tooltipRect.width;
        break;
      default:
        x = triggerRect.left + (triggerRect.width / 2) - (tooltipRect.width / 2);
    }

    // Calcul de la position verticale
    switch (side) {
      case 'top':
        y = triggerRect.top - tooltipRect.height - 8;
        break;
      case 'bottom':
        y = triggerRect.bottom + 8;
        break;
      case 'left':
        y = triggerRect.top + (triggerRect.height / 2) - (tooltipRect.height / 2);
        break;
      case 'right':
        y = triggerRect.top + (triggerRect.height / 2) - (tooltipRect.height / 2);
        break;
      default:
        y = triggerRect.top - tooltipRect.height - 8;
    }

    // Ajustements pour éviter que le tooltip sorte de l'écran
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Ajustement horizontal
    if (x < 8) x = 8;
    if (x + tooltipRect.width > viewportWidth - 8) {
      x = viewportWidth - tooltipRect.width - 8;
    }

    // Ajustement vertical
    if (y < 8) y = 8;
    if (y + tooltipRect.height > viewportHeight - 8) {
      y = viewportHeight - tooltipRect.height - 8;
    }

    setPosition({ x, y });
  };

  useEffect(() => {
    if (isVisible) {
      updatePosition();
      window.addEventListener('scroll', updatePosition);
      window.addEventListener('resize', updatePosition);
      
      return () => {
        window.removeEventListener('scroll', updatePosition);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [isVisible]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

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
    <div
      ref={triggerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="inline-block"
    >
      {children}
      
      <AnimatePresence>
        {isVisible && (
          <motion.div
            ref={tooltipRef}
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
            style={{
              position: 'fixed',
              left: position.x,
              top: position.y,
              zIndex: 9999,
              pointerEvents: 'none'
            }}
            className={`${className}`}
          >
            <div className="relative">
              <div className="px-3 py-2 text-sm text-white bg-gray-900 rounded-lg shadow-lg border border-gray-700 max-w-xs">
                {content}
                {/* Flèche du tooltip */}
                <div 
                  className={`absolute w-2 h-2 bg-gray-900 border-l border-b border-gray-700 ${getArrowPosition()} ${getArrowRotation()}`}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Tooltip;
