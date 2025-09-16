import React from 'react';

interface ToggleProps {
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  className?: string;
  disabled?: boolean;
}

const Toggle: React.FC<ToggleProps> = ({
  pressed = false,
  onPressedChange,
  className = '',
  disabled = false
}) => {
  return (
    <button
      type="button"
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-gray-200 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=on]:bg-blue-600 dark:bg-gray-700 dark:focus:ring-offset-gray-950 ${className}`}
      onClick={() => onPressedChange?.(!pressed)}
      disabled={disabled}
      data-state={pressed ? 'on' : 'off'}
    >
      <span 
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform duration-200 ease-in-out data-[state=on]:translate-x-5 dark:bg-gray-800`}
        aria-hidden="true"
      />
    </button>
  );
};

export default Toggle;