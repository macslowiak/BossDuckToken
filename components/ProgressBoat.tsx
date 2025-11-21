'use client';

import { useEffect, useState } from 'react';

export default function ProgressBoat() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const scrollTop = window.scrollY;
      const scrollableHeight = documentHeight - windowHeight;
      const progress = scrollableHeight > 0 ? scrollTop / scrollableHeight : 0;
      
      setScrollProgress(Math.min(progress, 1));
      setIsVisible(scrollTop > 200);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  // Calculate position along the left sidebar
  const sidebarHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const topOffset = 100; // Start below header
  const availableHeight = sidebarHeight - topOffset - 100; // Reserve space at bottom
  const boatPosition = topOffset + (scrollProgress * availableHeight);

  return (
    <div
      className="fixed left-12 md:left-16 z-40 transition-all duration-300 ease-out"
      style={{
        top: `${boatPosition}px`,
        transform: 'translateX(-50%)',
      }}
    >
      <div className="relative animate-float-slow">
        {/* Boat SVG */}
        <svg
          width="40"
          height="40"
          viewBox="0 0 40 40"
          className="drop-shadow-lg"
        >
          {/* Boat hull */}
          <path
            d="M5 25 Q20 15 35 25 L35 30 Q20 20 5 30 Z"
            fill="#fbbf24"
            stroke="#f59e0b"
            strokeWidth="1"
          />
          {/* Mast */}
          <line
            x1="20"
            y1="25"
            x2="20"
            y2="10"
            stroke="#8b5cf6"
            strokeWidth="2"
          />
          {/* Sail */}
          <path
            d="M20 10 L20 25 L30 20 Z"
            fill="#a78bfa"
            opacity="0.8"
          />
          {/* Flag */}
          <rect
            x="18"
            y="8"
            width="4"
            height="6"
            fill="#ef4444"
          />
        </svg>
        
        {/* Wake trail */}
        <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-blue-400 rounded-full opacity-50 animate-pulse"></div>
      </div>
    </div>
  );
}

