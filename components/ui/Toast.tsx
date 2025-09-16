import React, { useEffect, useState } from 'react';

interface ToastProps {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive';
  className?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({
  title,
  description,
  variant = 'default',
  className = '',
  open,
  onOpenChange,
  duration = 3000
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (open) {
      // 添加延迟以触发动画
      const timer = setTimeout(() => setIsVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [open]);

  useEffect(() => {
    if (open && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => onOpenChange(false), 300);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [open, duration, onOpenChange]);

  const closeToast = () => {
    setIsVisible(false);
    setTimeout(() => onOpenChange(false), 300);
  };

  if (!open && !isVisible) return null;

  const variantClasses = {
    default: 'bg-white text-gray-900 dark:bg-gray-800 dark:text-white',
    destructive: 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
  };

  return (
    <div 
      className={`fixed bottom-4 right-4 z-50 max-w-sm animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-auto ring-1 ring-gray-200 dark:ring-gray-700 ${variantClasses[variant]} ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} transition-all duration-300 ${className}`}
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-start space-x-3">
          <div className="text-sm font-medium">{title}</div>
          {description && (
            <div className="text-xs text-gray-500 dark:text-gray-400">{description}</div>
          )}
        </div>
        <button 
          type="button" 
          className="-m-1.5 rounded-full p-1.5 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:text-gray-500 dark:hover:text-gray-400 dark:focus:ring-offset-gray-950"
          onClick={closeToast}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Toast;