import React, { useState, useEffect, useRef } from 'react';

interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  delayDuration?: number;
}

const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  className = '',
  position = 'top',
  delayDuration = 300
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const delayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    delayTimerRef.current = setTimeout(() => {
      setIsVisible(true);
      // 延迟显示以触发动画
      setTimeout(() => setShowTooltip(true), 50);
    }, delayDuration);
  };

  const handleMouseLeave = () => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    setShowTooltip(false);
    setTimeout(() => setIsVisible(false), 300);
  };

  // 处理点击外部关闭tooltip
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current && 
        tooltipRef.current && 
        !triggerRef.current.contains(event.target as Node) && 
        !tooltipRef.current.contains(event.target as Node)
      ) {
        handleMouseLeave();
      }
    };

    if (isVisible) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
      }
    };
  }, [isVisible]);

  const positionClasses = {
    top: 'bottom-full mb-2 transform -translate-x-1/2 left-1/2',
    bottom: 'top-full mt-2 transform -translate-x-1/2 left-1/2',
    left: 'right-full mr-2 transform -translate-y-1/2 top-1/2',
    right: 'left-full ml-2 transform -translate-y-1/2 top-1/2'
  };

  const arrowPositionClasses = {
    top: 'bottom-0 left-1/2 transform translate-x-[-50%] translate-y-[50%] rotate-180',
    bottom: 'top-0 left-1/2 transform translate-x-[-50%] translate-y-[-50%]',
    left: 'right-0 top-1/2 transform translate-x-[50%] translate-y-[-50%] rotate-90',
    right: 'left-0 top-1/2 transform translate-x-[-50%] translate-y-[-50%] -rotate-90'
  };

  return (
    <div className="relative inline-block">
      <div 
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
      >
        {children}
      </div>
      {isVisible && (
        <div 
          ref={tooltipRef}
          className={`absolute z-50 w-64 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-900 shadow-lg opacity-0 transition-opacity duration-300 pointer-events-auto dark:border-gray-700 dark:bg-gray-800 dark:text-white ${positionClasses[position]} ${showTooltip ? 'opacity-100' : ''} ${className}`}
          role="tooltip"
        >
          {content}
          <div className={`absolute h-2 w-2 rotate-45 bg-white dark:bg-gray-800 ${arrowPositionClasses[position]}`}></div>
        </div>
      )}
    </div>
  );
};

export default Tooltip;