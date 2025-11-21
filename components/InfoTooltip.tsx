'use client';

import { useState, useRef, useEffect } from 'react';

interface InfoTooltipProps {
  content: string | React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export default function InfoTooltip({ 
  content, 
  position = 'top',
  className = '' 
}: InfoTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        tooltipRef.current &&
        buttonRef.current &&
        !tooltipRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const positionClasses = {
    top: 'bottom-full right-0 mb-2 sm:right-0',
    bottom: 'top-full right-0 mt-2 sm:right-0',
    left: 'right-full top-0 mr-2 sm:mr-2',
    right: 'left-full top-0 ml-2 sm:ml-2',
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="text-yellow-400 hover:text-yellow-300 transition-colors p-1 rounded-full hover:bg-yellow-500/10 focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
        aria-label="Show information"
        type="button"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={tooltipRef}
          className={`absolute z-50 ${positionClasses[position]} w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-96 sm:max-w-lg md:w-[500px]`}
          onMouseEnter={() => setIsOpen(true)}
          onMouseLeave={() => setIsOpen(false)}
          style={{
            left: position === 'top' || position === 'bottom' ? 'auto' : undefined,
            right: position === 'top' || position === 'bottom' ? '0' : undefined,
            transform: position === 'top' || position === 'bottom' ? 'translateX(0)' : undefined,
          }}
        >
          <div className="bg-gradient-to-br from-black/95 via-black/98 to-black/95 border-2 border-yellow-500/50 rounded-xl p-6 shadow-2xl shadow-yellow-500/20 backdrop-blur-xl animate-fade-in-scale">
            <div className="text-white/90 text-base leading-relaxed space-y-4">
              {typeof content === 'string' ? (
                <p className="text-base">{content}</p>
              ) : (
                <div className="space-y-4">{content}</div>
              )}
            </div>
            {/* Arrow */}
            <div
              className={`absolute ${
                position === 'top'
                  ? 'top-full right-4 border-t-yellow-500/50 border-t-8 border-x-transparent border-x-8 border-b-0'
                  : position === 'bottom'
                  ? 'bottom-full right-4 border-b-yellow-500/50 border-b-8 border-x-transparent border-x-8 border-t-0'
                  : position === 'left'
                  ? 'left-full top-4 border-l-yellow-500/50 border-l-8 border-y-transparent border-y-8 border-r-0'
                  : 'right-full top-4 border-r-yellow-500/50 border-r-8 border-y-transparent border-y-8 border-l-0'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
}

