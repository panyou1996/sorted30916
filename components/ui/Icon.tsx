import React from 'react';
import * as LucideIcons from 'lucide-react';

// 定义可用图标类型
interface IconProps {
  name: keyof typeof LucideIcons;
  size?: number;
  className?: string;
  [key: string]: any;
}

const Icon: React.FC<IconProps> = ({ 
  name, 
  size = 24, 
  className = '', 
  ...props 
}) => {
  // 获取Lucide图标组件并确保类型正确
  const IconComponent = LucideIcons[name] as React.ElementType;

  // 如果图标不存在，显示警告并返回null
  if (!IconComponent) {
    console.warn(`Icon ${name} does not exist in lucide-react.`);
    return null;
  }

  return (
    <IconComponent 
      size={size} 
      className={`inline-flex items-center justify-center ${className}`} 
      {...props} 
    />);
};

export default Icon;