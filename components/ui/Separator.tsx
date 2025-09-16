import React from 'react';

interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const Separator: React.FC<SeparatorProps> = ({ 
  orientation = 'horizontal', 
  className = '' 
}) => {
  const orientationClasses = {
    horizontal: 'h-px w-full',
    vertical: 'h-full w-px'
  };

  return (
    <div 
      className={`bg-gray-200 dark:bg-gray-700 ${orientationClasses[orientation]} ${className}`}
      role="separator"
    />
  );
};

export default Separator;