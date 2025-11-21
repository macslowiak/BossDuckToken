'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

interface AnimatedMemeImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  animation?: 'float' | 'bounce' | 'rotate' | 'pulse' | 'shake';
  delay?: number;
}

export default function AnimatedMemeImage({
  src,
  alt,
  width = 200,
  height = 200,
  className = '',
  animation = 'float',
  delay = 0,
}: AnimatedMemeImageProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const animationClass = {
    float: 'animate-float',
    bounce: 'animate-bounce',
    rotate: 'animate-rotate-slow',
    pulse: 'animate-pulse',
    shake: 'animate-shake',
  }[animation];

  return (
    <div
      className={`transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'} ${animationClass} ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className="drop-shadow-lg"
      />
    </div>
  );
}

