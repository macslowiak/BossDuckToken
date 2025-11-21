'use client';

import { useEffect, useState } from 'react';

export default function ParallaxBackground() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 opacity-10 pointer-events-none overflow-hidden">
      <div 
        className="absolute top-20 left-10 w-[500px] h-[500px] bg-yellow-400 rounded-full blur-3xl transition-transform duration-300 ease-out"
        style={{ transform: `translateY(${scrollY * 0.3}px)` }}
      ></div>
      <div 
        className="absolute bottom-20 right-10 w-[600px] h-[600px] bg-yellow-500 rounded-full blur-3xl transition-transform duration-300 ease-out"
        style={{ transform: `translateY(${scrollY * -0.2}px)` }}
      ></div>
      <div 
        className="absolute top-1/2 left-1/2 w-[400px] h-[400px] bg-yellow-300 rounded-full blur-3xl transition-transform duration-300 ease-out"
        style={{ transform: `translate(-50%, ${-50 + scrollY * 0.1}%)` }}
      ></div>
    </div>
  );
}

