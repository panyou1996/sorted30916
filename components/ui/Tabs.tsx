import React, { useState, createContext, useContext } from 'react';

interface TabsProps {
  children: React.ReactNode;
  defaultValue?: string;
  className?: string;
  [key: string]: any;
}

// 使用React Context来管理Tabs的状态
interface TabsContextType {
  value: string;
  setValue: React.Dispatch<React.SetStateAction<string>>;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

// 自定义Hook来使用Tabs上下文
export const useTabs = () => {
  const context = useContext(TabsContext);
  if (context === undefined) {
    throw new Error('useTabs must be used within a Tabs component');
  }
  return context;
};

const Tabs: React.FC<TabsProps> = ({ 
  children, 
  defaultValue = '', 
  className = '',
  ...props 
}) => {
  const [value, setValue] = useState(defaultValue);

  return (
    <TabsContext.Provider value={{ value, setValue }}>
      <div className={`w-full ${className}`} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
};

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

const TabsList: React.FC<TabsListProps> = ({ 
  children,
  className = '' 
}) => {
  return (
    <div className={`inline-flex h-10 items-center rounded-md bg-gray-100 p-1 text-gray-500 dark:bg-gray-800 dark:text-gray-400 ${className}`}>
      {children}
    </div>
  );
};

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

const TabsTrigger: React.FC<TabsTriggerProps> = ({ 
  value, 
  children,
  className = '' 
}) => {
  const { value: activeValue, setValue } = useTabs();
  const active = value === activeValue;
  
  const handleClick = () => {
    setValue(value);
  };

  const activeClass = active 
    ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-700 dark:text-white' 
    : 'hover:bg-white/50 dark:hover:bg-gray-700/50';
  
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm data-[state=active]:dark:bg-gray-700 data-[state=active]:dark:text-white dark:ring-offset-gray-950 ${activeClass} ${className}`}
      onClick={handleClick}
      data-value={value}
      data-state={active ? 'active' : 'inactive'}
    >
      {children}
    </button>
  );
};

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

const TabsContent: React.FC<TabsContentProps> = ({ 
  value, 
  children,
  className = '' 
}) => {
  const { value: activeValue } = useTabs();
  const active = value === activeValue;
  
  if (!active) {
    return null;
  }
  
  return (
    <div 
      className={`mt-2 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:ring-offset-gray-950 ${className}`}
      data-value={value}
    >
      {children}
    </div>
  );
};

export { Tabs, TabsList, TabsTrigger, TabsContent };