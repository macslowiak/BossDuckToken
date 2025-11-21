'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import DexScreenerChart from './DexScreenerChart';

interface ResizableDraggableChartProps {
  tokenAddress: string;
}

const STORAGE_KEY = 'chart_position_size';
const DEFAULT_WIDTH = 1200;
const DEFAULT_HEIGHT = 700;
const MIN_WIDTH = 400;
const MIN_HEIGHT = 400;
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;

export default function ResizableDraggableChart({ tokenAddress }: ResizableDraggableChartProps) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Load saved position and size from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const savedPosition = parsed.position || { x: 0, y: 0 };
          const savedSize = parsed.size || { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT };
          
          // Validate saved size is within bounds
          const validSize = {
            width: Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, savedSize.width)),
            height: Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, savedSize.height)),
          };
          
          // Validate position is within viewport
          const validPosition = {
            x: Math.max(0, Math.min(savedPosition.x, window.innerWidth - validSize.width)),
            y: Math.max(0, Math.min(savedPosition.y, window.innerHeight - validSize.height)),
          };
          
          setPosition(validPosition);
          setSize(validSize);
        } catch (e) {
          console.warn('Failed to parse saved chart position/size:', e);
          // Initialize with default size and center
          setSize({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
          setTimeout(() => {
            const x = (window.innerWidth - DEFAULT_WIDTH) / 2;
            const y = (window.innerHeight - DEFAULT_HEIGHT) / 2;
            setPosition({ x: Math.max(0, x), y: Math.max(0, y) });
          }, 0);
        }
      } else {
        // Initialize with default size and center on initial load
        setSize({ width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT });
        setTimeout(() => {
          const x = (window.innerWidth - DEFAULT_WIDTH) / 2;
          const y = (window.innerHeight - DEFAULT_HEIGHT) / 2;
          setPosition({ x: Math.max(0, x), y: Math.max(0, y) });
        }, 0);
      }
    }
  }, []);

  // Handle window resize - keep chart within bounds
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        // Constrain position to viewport
        const maxX = window.innerWidth - size.width;
        const maxY = window.innerHeight - size.height;
        
        setPosition({
          x: Math.max(0, Math.min(position.x, maxX)),
          y: Math.max(0, Math.min(position.y, maxY)),
        });
        
        // Constrain size to viewport if needed
        if (size.width > window.innerWidth) {
          setSize(prev => ({ ...prev, width: Math.max(MIN_WIDTH, window.innerWidth - 20) }));
        }
        if (size.height > window.innerHeight) {
          setSize(prev => ({ ...prev, height: Math.max(MIN_HEIGHT, window.innerHeight - 20) }));
        }
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [size.width, size.height, position]);

  // Center chart on mount
  const centerChart = useCallback(() => {
    if (typeof window !== 'undefined') {
      // Use current size or default
      const chartWidth = size.width || DEFAULT_WIDTH;
      const chartHeight = size.height || DEFAULT_HEIGHT;
      
      // Ensure size fits viewport
      const adjustedWidth = Math.min(chartWidth, window.innerWidth - 40);
      const adjustedHeight = Math.min(chartHeight, window.innerHeight - 40);
      
      if (adjustedWidth !== chartWidth || adjustedHeight !== chartHeight) {
        setSize({ width: adjustedWidth, height: adjustedHeight });
      }
      
      const x = (window.innerWidth - adjustedWidth) / 2;
      const y = (window.innerHeight - adjustedHeight) / 2;
      setPosition({ x: Math.max(0, x), y: Math.max(0, y) });
    }
  }, [size.width, size.height]);

  // Save to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ position, size }));
    }
  }, [position, size]);

  // Handle mouse move for dragging
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const newX = e.clientX - dragStart.x;
        const newY = e.clientY - dragStart.y;
        setPosition({
          x: Math.max(0, Math.min(newX, window.innerWidth - size.width)),
          y: Math.max(0, Math.min(newY, window.innerHeight - size.height)),
        });
      } else if (isResizing && resizeHandle) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        
        let newWidth = resizeStart.width;
        let newHeight = resizeStart.height;
        let newX = position.x;
        let newY = position.y;

        if (resizeHandle.includes('right')) {
          newWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, resizeStart.width + deltaX));
        }
        if (resizeHandle.includes('left')) {
          newWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, resizeStart.width - deltaX));
          newX = position.x + (resizeStart.width - newWidth);
        }
        if (resizeHandle.includes('bottom')) {
          newHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, resizeStart.height + deltaY));
        }
        if (resizeHandle.includes('top')) {
          newHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, resizeStart.height - deltaY));
          newY = position.y + (resizeStart.height - newHeight);
        }

        // Constrain to viewport
        if (newX < 0) {
          newWidth += newX;
          newX = 0;
        }
        if (newY < 0) {
          newHeight += newY;
          newY = 0;
        }
        if (newX + newWidth > window.innerWidth) {
          newWidth = window.innerWidth - newX;
        }
        if (newY + newHeight > window.innerHeight) {
          newHeight = window.innerHeight - newY;
        }

        setSize({ width: Math.max(MIN_WIDTH, newWidth), height: Math.max(MIN_HEIGHT, newHeight) });
        setPosition({ x: Math.max(0, newX), y: Math.max(0, newY) });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setResizeHandle(null);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, resizeHandle, dragStart, resizeStart, position, size]);

  const handleDragStart = (e: React.MouseEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).closest('.chart-header')) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleResizeStart = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeHandle(handle);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    });
  };

  if (!tokenAddress) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className="fixed z-50 cursor-move select-none"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
      }}
      onMouseDown={handleDragStart}
    >
      <div className="bg-black/90 backdrop-blur-sm border-2 border-yellow-400/50 rounded-xl shadow-2xl w-full h-full flex flex-col overflow-hidden">
        {/* Header - Draggable area */}
        <div className="chart-header flex items-center justify-between px-4 py-2 bg-yellow-400/10 border-b border-yellow-400/30 cursor-move flex-shrink-0">
          <h2 className="text-lg md:text-xl font-bold text-yellow-400">Price Chart</h2>
          <button
            onClick={centerChart}
            className="px-3 py-1 text-xs bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/50 rounded text-yellow-400 transition-colors"
            title="Center chart"
          >
            Center
          </button>
        </div>

        {/* Chart content */}
        <div className="flex-1 min-h-0 overflow-hidden relative">
          <DexScreenerChart tokenAddress={tokenAddress} />
        </div>

        {/* Resize handles - Corner handles */}
        <div
          className="absolute top-0 left-0 w-5 h-5 cursor-nwse-resize bg-yellow-400/60 hover:bg-yellow-400/80 border-2 border-yellow-400 rounded-br-lg transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'top-left')}
          title="Resize"
        />
        <div
          className="absolute top-0 right-0 w-5 h-5 cursor-nesw-resize bg-yellow-400/60 hover:bg-yellow-400/80 border-2 border-yellow-400 rounded-bl-lg transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'top-right')}
          title="Resize"
        />
        <div
          className="absolute bottom-0 left-0 w-5 h-5 cursor-nesw-resize bg-yellow-400/60 hover:bg-yellow-400/80 border-2 border-yellow-400 rounded-tr-lg transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'bottom-left')}
          title="Resize"
        />
        <div
          className="absolute bottom-0 right-0 w-5 h-5 cursor-nwse-resize bg-yellow-400/60 hover:bg-yellow-400/80 border-2 border-yellow-400 rounded-tl-lg transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'bottom-right')}
          title="Resize"
        />
        
        {/* Edge handles */}
        <div
          className="absolute top-0 left-1/2 transform -translate-x-1/2 w-16 h-3 cursor-ns-resize bg-yellow-400/50 hover:bg-yellow-400/70 rounded-b transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'top')}
          title="Resize height"
        />
        <div
          className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-16 h-3 cursor-ns-resize bg-yellow-400/50 hover:bg-yellow-400/70 rounded-t transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'bottom')}
          title="Resize height"
        />
        <div
          className="absolute left-0 top-1/2 transform -translate-y-1/2 w-3 h-16 cursor-ew-resize bg-yellow-400/50 hover:bg-yellow-400/70 rounded-r transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'left')}
          title="Resize width"
        />
        <div
          className="absolute right-0 top-1/2 transform -translate-y-1/2 w-3 h-16 cursor-ew-resize bg-yellow-400/50 hover:bg-yellow-400/70 rounded-l transition-all z-10"
          onMouseDown={(e) => handleResizeStart(e, 'right')}
          title="Resize width"
        />
      </div>
    </div>
  );
}

