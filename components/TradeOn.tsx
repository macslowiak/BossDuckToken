'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface TradingSite {
  name: string;
  url: string;
  icon: string;
}

const tradingSites: TradingSite[] = [
  {
    name: 'Pump.fun',
    url: 'https://pump.fun/coin/4PQWgdwvfi28N9E1nuD9tUoUMYcTzLrrrNEyJa2zpump',
    icon: '/images/logos/pump_fun_logo.png',
  },
];

export default function TradeOn() {
  const [isHovered, setIsHovered] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Toggle on mobile (click), hover on desktop
  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  // Close dropdown when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 left-4 z-40 md:top-6 md:left-6 md:bottom-auto md:z-50"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative pb-1 md:pb-1">
        {/* Trigger Button */}
        <button
          onClick={handleToggle}
          className="bg-gradient-to-b from-black/90 via-black/95 to-black/90 backdrop-blur-xl border border-yellow-500/40 rounded-lg px-4 py-2 text-white/90 hover:text-yellow-400 transition-all duration-300 shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 hover:border-yellow-500/60"
          aria-label="Trade on exchanges"
        >
          <span className="text-sm font-medium uppercase tracking-wide">TRADE ON</span>
        </button>

        {/* Dropdown Menu */}
        {(isHovered || isOpen) && (
          <div className="absolute bottom-full left-0 mb-0.5 md:bottom-auto md:top-full md:mb-0 md:mt-0.5 bg-gradient-to-b from-black/95 via-black/98 to-black/95 backdrop-blur-xl border border-yellow-500/40 rounded-lg shadow-2xl shadow-yellow-500/20 min-w-[200px] overflow-hidden animate-slide-down">
            <div className="py-2">
              {tradingSites.map((site, index) => (
                <Link
                  key={index}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-yellow-500/10 transition-all duration-200 group"
                >
                  <div className="relative w-8 h-8 flex-shrink-0">
                    <Image
                      src={site.icon}
                      alt={site.name}
                      fill
                      className="object-contain group-hover:scale-110 transition-transform duration-200"
                    />
                  </div>
                  <span className="text-white/90 group-hover:text-yellow-400 font-medium text-sm transition-colors duration-200">
                    {site.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

