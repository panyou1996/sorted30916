import React, { useState, useRef, useEffect } from 'react';

interface SelectProps {
  children: React.ReactNode;
  defaultValue?: string;
  className?: string;
  [key: string]: any;
}

// 使用React Context来管理Select的状态
interface SelectContextType {
  value: string | undefined;
  setValue: React.Dispatch<React.SetStateAction<string | undefined>>;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SelectContext = React.createContext<SelectContextType | undefined>(undefined);

const Select: React.FC<SelectProps> = ({ children, defaultValue, className = '', ...props }) => {
  const [value, setValue] = useState<string | undefined>(defaultValue);
  const [open, setOpen] = useState(false);

  // 处理外部点击关闭下拉菜单
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // 查找最近的Select容器
      const selectContainer = (event.target as HTMLElement).closest('[data-select-container]');
      if (!selectContainer) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <SelectContext.Provider value={{ value, setValue, open, setOpen }}>
      <div className={`relative ${className}`} {...props} data-select-container>
        {children}
      </div>
    </SelectContext.Provider>
  );
};

// 自定义Hook来使用Select上下文
export const useSelect = () => {
  const context = React.useContext(SelectContext);
  if (context === undefined) {
    throw new Error('useSelect must be used within a Select component');
  }
  return context;
};

interface SelectTriggerProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

// 正确定义React.forwardRef的类型
type SelectTriggerComponent = React.ForwardRefRenderFunction<HTMLButtonElement, SelectTriggerProps>;

const SelectTriggerComponent: SelectTriggerComponent = ({ id, children, className = '', onClick }, ref) => {
  const { open, setOpen } = useSelect();
  
  const handleClick = () => {
    onClick?.();
    setOpen(!open);
  };
  
  return (
    <button
      ref={ref}
      id={id}
      className={`flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus:ring-blue-500 ${className}`}
      onClick={handleClick}
    >
      {children}
      <svg className="h-4 w-4 opacity-50" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1 3L5 7L9 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
};

// 使用React.forwardRef包装组件，并为其提供正确的类型
const SelectTrigger = React.forwardRef(SelectTriggerComponent);
SelectTrigger.displayName = 'SelectTrigger';

interface SelectValueProps {
  placeholder?: string;
}

const SelectValue: React.FC<SelectValueProps> = ({ placeholder }) => {
  const { value } = useSelect();
  
  return (
    <span className="text-gray-500 dark:text-gray-400">
      {value || placeholder}
    </span>
  );
};

interface SelectContentProps {
  children: React.ReactNode;
  className?: string;
}

const SelectContent: React.FC<SelectContentProps> = ({ children, className = '' }) => {
  const { open } = useSelect();
  
  if (!open) return null;
  
  return (
    <div className={`absolute z-50 mt-1 max-h-60 w-full overflow-hidden rounded-md border border-gray-200 bg-white py-1 text-sm shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:border-gray-700 dark:bg-gray-800 ${className}`}>
      {children}
    </div>
  );
};

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (value: string) => void;
}

const SelectItem: React.FC<SelectItemProps> = ({ value, children, className = '', onClick }) => {
  const { setValue } = useSelect();
  
  const handleClick = () => {
    setValue(value);
    onClick?.(value);
  };
  
  return (
    <div
      className={`relative flex cursor-default select-none items-center px-3 py-2 text-gray-900 focus:bg-blue-50 focus:text-blue-700 dark:text-gray-100 dark:focus:bg-blue-900/20 dark:focus:text-blue-400 ${className}`}
      data-value={value}
      onClick={handleClick}
    >
      {children}
    </div>
  );
};

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };