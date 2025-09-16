import React from 'react';

interface AlertProps {
  children: React.ReactNode;
  variant?: 'default' | 'destructive' | 'warning' | 'info' | 'success';
  className?: string;
}

const Alert: React.FC<AlertProps> = ({ 
  children, 
  variant = 'default', 
  className = '' 
}) => {
  const variantClasses = {
    default: 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
    destructive: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400',
    warning: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400',
    info: 'bg-gray-50 text-gray-700 dark:bg-gray-800/50 dark:text-gray-300',
    success: 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
  };

  return (
    <div 
      className={`relative w-full rounded-lg border p-4 text-sm ${variantClasses[variant]} ${className}`}
    >
      {children}
    </div>
  );
};

export default Alert;