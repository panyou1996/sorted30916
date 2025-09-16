import React from 'react';

interface TextareaProps {
  id?: string;
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  className?: string;
  disabled?: boolean;
  minHeight?: string;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
  [key: string]: any;
}

const Textarea: React.FC<TextareaProps> = ({
  id,
  placeholder,
  value,
  onChange,
  className = '',
  disabled = false,
  minHeight,
  resize = 'vertical',
  ...props
}) => {
  const baseClasses = 'flex min-h-[80px] w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm ring-offset-white placeholder:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:ring-offset-gray-950 dark:placeholder:text-gray-400 dark:focus-visible:ring-blue-500';
  
  const resizeClass = `resize-${resize}`;
  const minHeightClass = minHeight ? `min-h-[${minHeight}]` : '';
  
  return (
    <textarea
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className={`${baseClasses} ${resizeClass} ${minHeightClass} ${className}`}
      {...props}
    />
  );
};

export default Textarea;