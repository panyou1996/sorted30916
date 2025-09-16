import React, { useState, useRef, useEffect, createContext, useContext } from 'react';

// 创建上下文来管理下拉菜单的状态
interface DropdownMenuContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const DropdownMenuContext = createContext<DropdownMenuContextType | undefined>(undefined);

interface DropdownMenuProps {
  children: React.ReactNode;
  className?: string;
}

const DropdownMenu: React.FC<DropdownMenuProps> = ({ children, className = '' }) => {
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  // 处理外部点击关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        open &&
        triggerRef.current && 
        contentRef.current && 
        !triggerRef.current.contains(event.target as Node) && 
        !contentRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className={`relative inline-block ${className}`}>
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
};

// 自定义Hook来使用上下文
export const useDropdownMenu = () => {
  const context = useContext(DropdownMenuContext);
  if (context === undefined) {
    throw new Error('useDropdownMenu must be used within a DropdownMenu');
  }
  return context;
};

interface DropdownMenuTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
}

const DropdownMenuTrigger: React.ForwardRefRenderFunction<HTMLDivElement, DropdownMenuTriggerProps> = ({ 
  children, 
  asChild = false, 
  className = '', 
  onClick 
}, ref) => { 
  const { open, setOpen } = useDropdownMenu();
  
  const handleClick = (e: React.MouseEvent) => {
    onClick?.(e);
    setOpen(!open);
  };
  
  // 如果不是asChild模式，直接渲染div
  if (!asChild) {
    return (
      <div 
        ref={ref}
        className={className}
        onClick={handleClick}
      >
        {children}
      </div>
    );
  }
  
  // 这里简化实现，不使用React.cloneElement
  // 为了保持类型安全，我们直接警告并渲染children
  console.warn('DropdownMenuTrigger: asChild is not fully implemented due to type safety concerns');
  return <React.Fragment>{children}</React.Fragment>;
};

// 使用React.forwardRef包装组件，以便正确传递ref
const ForwardedDropdownMenuTrigger = React.forwardRef(DropdownMenuTrigger);
ForwardedDropdownMenuTrigger.displayName = 'DropdownMenuTrigger';

interface DropdownMenuContentProps {
  children: React.ReactNode;
  align?: 'start' | 'end';
  className?: string;
}

const DropdownMenuContent: React.ForwardRefRenderFunction<HTMLDivElement, DropdownMenuContentProps> = ({ 
  children, 
  align = 'start', 
  className = '' 
}, ref) => {
  const { open } = useDropdownMenu();
  
  if (!open) return null;
  
  const alignClass = align === 'end' ? 'right-0' : 'left-0';
  
  return (
    <div 
      ref={ref}
      className={`absolute z-50 mt-1 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:border-gray-700 dark:bg-gray-800 ${alignClass} ${className}`}
    >
      {children}
    </div>
  );
};

// 使用React.forwardRef包装组件，以便正确传递ref
const ForwardedDropdownMenuContent = React.forwardRef(DropdownMenuContent);
ForwardedDropdownMenuContent.displayName = 'DropdownMenuContent';

interface DropdownMenuItemProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const DropdownMenuItem: React.FC<DropdownMenuItemProps> = ({ children, className = '', onClick }) => {
  return (
    <button
      className={`flex w-full items-center rounded-none px-4 py-2 text-sm font-medium leading-none text-gray-700 hover:bg-gray-100 focus:outline-none focus:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700 dark:focus:bg-gray-700 ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export {
  DropdownMenu,
  ForwardedDropdownMenuTrigger as DropdownMenuTrigger,
  ForwardedDropdownMenuContent as DropdownMenuContent,
  DropdownMenuItem
};