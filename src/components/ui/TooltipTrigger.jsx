import React, { forwardRef } from 'react';

const TooltipTrigger = forwardRef(({ 
  children, 
  asChild = false,
  className = '',
  ...props 
}, ref) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      className: `${className} ${children.props.className || ''}`.trim(),
      ...props
    });
  }

  return (
    <div
      ref={ref}
      className={className}
      {...props}
    >
      {children}
    </div>
  );
});

TooltipTrigger.displayName = 'TooltipTrigger';

export default TooltipTrigger;
