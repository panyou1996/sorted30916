import React from 'react';

interface CheckboxProps {
  id?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}

const Checkbox: React.FC<CheckboxProps> = ({
  id,
  checked = false,
  onCheckedChange,
  className = '',
  disabled = false
}) => {
  return (
    <div className="flex items-center space-x-2">
      <div className="flex items-center justify-center">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={(e) => onCheckedChange?.(e.target.checked)}
          disabled={disabled}
          className={`peer h-4 w-4 shrink-0 rounded-sm border border-gray-300 bg-transparent ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:border-gray-700 dark:ring-offset-gray-950 dark:data-[state=checked]:bg-blue-600 dark:data-[state=checked]:border-blue-600`}
        />
        <div className="absolute flex items-center justify-center">
          <svg
            className="h-4 w-4 text-white opacity-0 transition-opacity data-[state=checked]:opacity-100"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M11.6666 3.33334L5.83325 9.16667L2.33325 5.66667"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default Checkbox;