import React, { useEffect, useRef, useState } from "react";

interface AudioPlayerProps {
  src: string;
  onClose: () => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  autoPlay?: boolean;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ src, onClose }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>(() => ({
    x:
      typeof window !== "undefined"
        ? Math.max(0, Math.floor((window.innerWidth - 420) / 2))
        : 16,
    y:
      typeof window !== "undefined"
        ? Math.max(0, Math.floor((window.innerHeight - 110) / 2))
        : 16,
  }));
  const [width, setWidth] = useState<number>(420);
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Unified drag handlers for both mouse and touch
  const startDrag = (clientX: number, clientY: number) => {
    dragOffset.current = {
      x: clientX - position.x,
      y: clientY - position.y,
    };
    setIsDragging(true);
    document.body.style.userSelect = 'none';
    document.body.style.touchAction = 'none';
  };

  const handleDragMove = (clientX: number, clientY: number) => {
    if (!isDragging) return;
    
    const nextX = clientX - dragOffset.current.x;
    const nextY = clientY - dragOffset.current.y;
    const maxX = typeof window !== "undefined" ? window.innerWidth - width - 8 : nextX;
    const maxY = typeof window !== "undefined" ? window.innerHeight - 60 : nextY;
    
    setPosition({
      x: Math.max(0, Math.min(nextX, maxX)),
      y: Math.max(0, Math.min(nextY, maxY)),
    });
  };

  const endDrag = () => {
    setIsDragging(false);
    document.body.style.userSelect = '';
    document.body.style.touchAction = '';
  };

  // Mouse event handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    startDrag(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: MouseEvent) => {
    handleDragMove(e.clientX, e.clientY);
  };

  // Touch event handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches[0];
    startDrag(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const touch = e.touches[0];
    handleDragMove(touch.clientX, touch.clientY);
  };

  // Effect for event listeners
  useEffect(() => {
    if (isDragging) {
      // Mouse events
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", endDrag);
      
      // Touch events
      window.addEventListener("touchmove", handleTouchMove, { passive: false });
      window.addEventListener("touchend", endDrag);
      window.addEventListener("touchcancel", endDrag);
    } else {
      // Mouse events
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", endDrag);
      
      // Touch events
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", endDrag);
      window.removeEventListener("touchcancel", endDrag);
    }

    return () => {
      // Cleanup all event listeners
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", endDrag);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", endDrag);
      window.removeEventListener("touchcancel", endDrag);
    };
  }, [isDragging]);

  // Handle window resize to keep player within bounds
  useEffect(() => {
    const handleResize = () => {
      const maxX = typeof window !== "undefined" ? window.innerWidth - width - 8 : position.x;
      const maxY = typeof window !== "undefined" ? window.innerHeight - 60 : position.y;
      
      setPosition(prev => ({
        x: Math.max(0, Math.min(prev.x, maxX)),
        y: Math.max(0, Math.min(prev.y, maxY)),
      }));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [width]);

  // Touch-optimized close handler
  const handleClose = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  return (
    <div
      className="fixed z-40 pointer-events-auto bg-white border border-gray-300 shadow-lg rounded-md"
      style={{ 
        left: position.x, 
        top: position.y, 
        width, 
        maxWidth: "90vw",
        touchAction: isDragging ? 'none' : 'auto'
      }}
    >
      {/* Draggable header */}
      <div
        className="cursor-move px-3 py-1 border-b border-gray-200 flex items-center justify-between select-none"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        style={{ touchAction: 'none' }} // Prevent browser touch gestures on draggable area
      >
        <span className="text-xs text-gray-600">Audio Player</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClose}
            onTouchEnd={handleClose}
            className="px-2 py-0.5 text-xs rounded border border-gray-300 hover:bg-gray-100 touch-manipulation"
            style={{ touchAction: 'manipulation' }}
            title="Close player"
          >
            ✕
          </button>
        </div>
      </div>
      
      {/* Audio controls */}
      <div className="px-3 py-2 flex items-center gap-3">
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          controls
          style={{ width: "100%" }}
          // Add touch-friendly audio controls
          onTouchStart={(e) => e.stopPropagation()} // Prevent dragging when interacting with audio controls
        />
      </div>
    </div>
  );
};

export default AudioPlayer;