import React, { useState, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import TooltipTrigger from './TooltipTrigger';
import TooltipContent from './TooltipContent';

const TooltipRoot = ({ 
  children, 
  open,
  defaultOpen,
  onOpenChange,
  delayDuration = 200,
  disableHoverableContent = false,
  ...props 
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen || false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const triggerRef = useRef(null);
  const contentRef = useRef(null);
  const timeoutRef = useRef(null);

  const controlled = open !== undefined;
  const isOpenState = controlled ? open : isOpen;

  const handleOpenChange = (newOpen) => {
    if (controlled) {
      onOpenChange?.(newOpen);
    } else {
      setIsOpen(newOpen);
    }
  };

  const handleMouseEnter = () => {
    if (disableHoverableContent) return;
    
    timeoutRef.current = setTimeout(() => {
      handleOpenChange(true);
    }, delayDuration);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    handleOpenChange(false);
  };

  const updatePosition = () => {
    if (!triggerRef.current || !contentRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const contentRect = contentRef.current.getBoundingClientRect();
    
    // Position par défaut au-dessus de l'élément déclencheur
    let x = triggerRect.left + (triggerRect.width / 2) - (contentRect.width / 2);
    let y = triggerRect.top - contentRect.height - 8;

    // Ajustements pour éviter que le tooltip sorte de l'écran
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Ajustement horizontal
    if (x < 8) x = 8;
    if (x + contentRect.width > viewportWidth - 8) {
      x = viewportWidth - contentRect.width - 8;
    }

    // Ajustement vertical
    if (y < 8) {
      // Si pas assez d'espace au-dessus, placer en dessous
      y = triggerRect.bottom + 8;
    }
    if (y + contentRect.height > viewportHeight - 8) {
      y = viewportHeight - contentRect.height - 8;
    }

    setPosition({ x, y });
  };

  useEffect(() => {
    if (isOpenState) {
      updatePosition();
      window.addEventListener('scroll', updatePosition);
      window.addEventListener('resize', updatePosition);
      
      return () => {
        window.removeEventListener('scroll', updatePosition);
        window.removeEventListener('resize', updatePosition);
      };
    }
  }, [isOpenState]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Trouver les composants enfants
  const trigger = React.Children.toArray(children).find(
    child => child.type === TooltipTrigger
  );
  
  const content = React.Children.toArray(children).find(
    child => child.type === TooltipContent
  );

  if (!trigger || !content) {
    console.warn('TooltipRoot requires both TooltipTrigger and TooltipContent children');
    return null;
  }

  return (
    <>
      {React.cloneElement(trigger, {
        ref: triggerRef,
        onMouseEnter: handleMouseEnter,
        onMouseLeave: handleMouseLeave,
        ...props
      })}
      
      <AnimatePresence>
        {isOpenState && (
          <div
            ref={contentRef}
            style={{
              position: 'fixed',
              left: position.x,
              top: position.y,
              zIndex: 9999,
              pointerEvents: 'none'
            }}
          >
            {React.cloneElement(content, {
              side: 'top',
              align: 'center'
            })}
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

TooltipRoot.displayName = 'TooltipRoot';

export default TooltipRoot;
