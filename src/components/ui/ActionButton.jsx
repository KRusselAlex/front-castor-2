import React from 'react';
import { TooltipRoot, TooltipTrigger, TooltipContent } from './index';

const ActionButton = ({ 
  icon: Icon, 
  onClick, 
  className = '', 
  tooltipContent, 
  tooltipSide = 'top',
  children,
  ...props 
}) => {
  if (!tooltipContent) {
    return (
      <button className={className} onClick={onClick} {...props}>
        {Icon && <Icon className="w-4 h-4" />}
        {children}
      </button>
    );
  }

  return (
    <TooltipRoot>
      <TooltipTrigger>
        <button className={className} onClick={onClick} {...props}>
          {Icon && <Icon className="w-4 h-4" />}
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side={tooltipSide}>
        {tooltipContent}
      </TooltipContent>
    </TooltipRoot>
  );
};

export default ActionButton;
