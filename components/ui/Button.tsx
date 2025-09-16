import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'default' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  [key: string]: any;
}

const Button: React.FC<ButtonProps> = ({
  children,
  type = 'button',
  variant = 'default',
  size = 'md',
  className = '',
  disabled = false,
  onClick,
  ...props
}) => {
  // 基础样式
  const baseClasses = 'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 dark:ring-offset-gray-950 dark:focus-visible:ring-blue-500';
  
  // 变体样式
  const variantClasses = {
    default: 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800',
    destructive: 'bg-red-600 text-white hover:bg-red-700 dark:bg-red-600 dark:hover:bg-red-700'
  }[variant];
  
  // 尺寸样式
  const sizeClasses = {
    sm: 'h-9 px-3',
    md: 'h-10 px-4',
    lg: 'h-11 px-8',
    icon: 'h-9 w-9 p-0'
  }[size];
  
  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;