import React, { useState, useEffect, useRef } from "react";

interface TranslationDisplayProps {
  translatedText: string | { translated_text?: string };
  onClose: () => void;
}

const TranslationDisplay: React.FC<TranslationDisplayProps> = ({ translatedText, onClose }) => {
  const [pos, setPos] = useState({ x: 500, y: 100 });
  const [size, setSize] = useState({ width: 500, height: 300 });
  const [rotation, setRotation] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeCorner, setResizeCorner] = useState<"top-left" | "top-right" | "bottom-left" | "bottom-right" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  let displayText = "";
  if (typeof translatedText === "string") {
    displayText = translatedText;
  } else if (translatedText && typeof translatedText === "object" && "translated_text" in translatedText) {
    displayText = translatedText.translated_text || "";
  }
  const safeText = displayText || "";
  const formattedText = safeText.replace(/\\r\\n/g, "\n");

  // Unified pointer movement handler
  const handlePointerMove = (clientX: number, clientY: number) => {
    if (isDragging) {
      const newX = clientX - dragStart.x;
      const newY = clientY - dragStart.y;
      
      // Keep within viewport boundaries
      const maxX = window.innerWidth - size.width;
      const maxY = window.innerHeight - size.height;
      
      setPos({
        x: Math.max(0, Math.min(newX, maxX)),
        y: Math.max(0, Math.min(newY, maxY)),
      });
    } else if (isResizing && resizeCorner) {
      let { width, height } = size;
      let { x, y } = pos;
      const minSize = 150;
      const maxWidth = window.innerWidth - x;
      const maxHeight = window.innerHeight - y;

      switch (resizeCorner) {
        case "bottom-right":
          width = Math.max(minSize, Math.min(clientX - pos.x, maxWidth));
          height = Math.max(minSize, Math.min(clientY - pos.y, maxHeight));
          break;
        case "bottom-left":
          width = Math.max(minSize, Math.min(width + (x - clientX), x + width));
          height = Math.max(minSize, Math.min(clientY - pos.y, maxHeight));
          const newX = Math.max(0, clientX);
          width = x + width - newX; // Adjust width based on new x position
          x = newX;
          break;
        case "top-right":
          width = Math.max(minSize, Math.min(clientX - pos.x, maxWidth));
          height = Math.max(minSize, Math.min(height + (y - clientY), y + height));
          const newY = Math.max(0, clientY);
          height = y + height - newY; // Adjust height based on new y position
          y = newY;
          break;
        case "top-left":
          width = Math.max(minSize, Math.min(width + (x - clientX), x + width));
          height = Math.max(minSize, Math.min(height + (y - clientY), y + height));
          const newX2 = Math.max(0, clientX);
          const newY2 = Math.max(0, clientY);
          width = x + width - newX2;
          height = y + height - newY2;
          x = newX2;
          y = newY2;
          break;
        default:
          break;
      }

      // Ensure minimum size
      if (width >= minSize && height >= minSize) {
        setSize({ width, height });
        setPos({ x, y });
      }
    }
  };

  const handlePointerEnd = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeCorner(null);
    document.body.style.userSelect = '';
    document.body.style.touchAction = '';
    document.body.style.cursor = '';
  };

  // Mouse event handlers
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging && !isResizing) return;
      e.preventDefault();
      handlePointerMove(e.clientX, e.clientY);
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (isDragging || isResizing) {
        e.preventDefault();
        handlePointerEnd();
      }
    };

    if (isDragging || isResizing) {
      document.addEventListener("mousemove", handleMouseMove, { passive: false });
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, isResizing, dragStart, resizeCorner, pos, size]);

  // Touch event handlers
  useEffect(() => {
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging && !isResizing) return;
      e.preventDefault();
      const touch = e.touches[0];
      handlePointerMove(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (isDragging || isResizing) {
        e.preventDefault();
        handlePointerEnd();
      }
    };

    if (isDragging || isResizing) {
      document.addEventListener("touchmove", handleTouchMove, { passive: false });
      document.addEventListener("touchend", handleTouchEnd);
      document.addEventListener("touchcancel", handleTouchEnd);
    }

    return () => {
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [isDragging, isResizing, dragStart, resizeCorner, pos, size]);

  // Start dragging
  const handleDragPointerStart = (clientX: number, clientY: number) => {
    setIsDragging(true);
    setIsResizing(false);
    setResizeCorner(null);
    setDragStart({ x: clientX - pos.x, y: clientY - pos.y });
    document.body.style.userSelect = 'none';
    document.body.style.touchAction = 'none';
    document.body.style.cursor = 'move';
  };

  const handleDragMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    handleDragPointerStart(e.clientX, e.clientY);
  };

  const handleDragTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const touch = e.touches[0];
    handleDragPointerStart(touch.clientX, touch.clientY);
  };

  // Start resizing
  const handleResizePointerStart = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") => (
    clientX: number,
    clientY: number
  ) => {
    setIsResizing(true);
    setIsDragging(false);
    setResizeCorner(corner);
    document.body.style.userSelect = 'none';
    document.body.style.touchAction = 'none';
    
    // Set appropriate cursor based on corner
    const cursor = corner.includes('left') && corner.includes('top') ? 'nwse-resize' :
                  corner.includes('right') && corner.includes('top') ? 'nesw-resize' :
                  corner.includes('left') && corner.includes('bottom') ? 'nesw-resize' :
                  'nwse-resize';
    document.body.style.cursor = cursor;
  };

  const handleResizeMouseDown = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") => (
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    handleResizePointerStart(corner)(e.clientX, e.clientY);
  };

  const handleResizeTouchStart = (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") => (
    e: React.TouchEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches[0];
    handleResizePointerStart(corner)(touch.clientX, touch.clientY);
  };

  // Rotate handler
  const handleRotate = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setRotation((r) => (r + 90) % 360);
  };

  // Delete handler
  const handleDelete = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onClose();
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: "fixed",
        top: pos.y,
        left: pos.x,
        width: size.width,
        height: size.height,
        border: "2px solid #3a86ff",
        background: "white",
        transform: `rotate(${rotation}deg)`,
        boxSizing: "border-box",
        userSelect: isDragging || isResizing ? "none" : "text",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        touchAction: "none",
        zIndex: 1000,
        boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
        borderRadius: "8px",
      }}
    >
      {/* Drag header */}
      <div
        onMouseDown={handleDragMouseDown}
        onTouchStart={handleDragTouchStart}
        style={{
          userSelect: "none",
          backgroundColor: "#0b101ae3",
          color: "white",
          padding: "8px 12px",
          cursor: "move",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          touchAction: "none",
          flexShrink: 0,
        }}
      >
        <span style={{ fontSize: "14px", fontWeight: 500 }}>Translation</span>
        <div style={{ display: "flex", gap: 8 }}>
          {/* Rotate button */}
          <button
            onClick={handleRotate}
            onTouchEnd={handleRotate}
            title="Rotate"
            style={{
              background: "white",
              borderRadius: "50%",
              border: "none",
              width: 28,
              height: 28,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              touchAction: "manipulation",
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
              <path d="M8 2v2.5a.5.5 0 0 0 .5.5H11" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M13.5 8A5.5 5.5 0 1 1 8 2" stroke="#2563eb" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          {/* Delete button */}
          <button
            onClick={handleDelete}
            onTouchEnd={handleDelete}
            title="Delete"
            style={{
              background: "white",
              borderRadius: "50%",
              border: "none",
              width: 28,
              height: 28,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
              touchAction: "manipulation",
            }}
          >
            <svg width="16" height="16" fill="none" viewBox="0 0 16 16">
              <rect x="6" y="7" width="1" height="4" rx=".5" fill="#dc2626" />
              <rect x="9" y="7" width="1" height="4" rx=".5" fill="#dc2626" />
              <rect x="3" y="4" width="10" height="1.5" rx=".75" fill="#dc2626" />
              <rect x="5" y="2" width="6" height="1.5" rx=".75" fill="#dc2626" />
              <rect x="4" y="5" width="8" height="8" rx="2" stroke="#dc2626" strokeWidth="1.2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Text content */}
      <div 
        style={{ 
          flex: 1, 
          margin: 12,
          padding: 8,
          overflow: "auto",
          userSelect: "text",
          touchAction: "pan-y",
          fontSize: "14px",
          lineHeight: "1.5",
        }}
      >
        {formattedText}
      </div>

      {/* Resize handles with touch support */}
      <div
        style={{ 
          position: "absolute", 
          top: 0, 
          left: 0, 
          width: 8, 
          height: 8, 
          cursor: "nwse-resize", 
          backgroundColor: "#3a86ff",
          touchAction: "none",
          zIndex: 1001,
          borderRadius: "30px 30px 30px 30px",
        }}
        onMouseDown={handleResizeMouseDown("top-left")}
        onTouchStart={handleResizeTouchStart("top-left")}
      />
      <div
        style={{ 
          position: "absolute", 
          top: 0, 
          right: 0, 
          width: 8, 
          height: 8,  
          cursor: "nesw-resize", 
          backgroundColor: "#3a86ff",
          touchAction: "none",
          zIndex: 1001,
          borderRadius: "30px 30px 30px 30px",
        }}
        onMouseDown={handleResizeMouseDown("top-right")}
        onTouchStart={handleResizeTouchStart("top-right")}
      />
      <div
        style={{ 
          position: "absolute", 
          bottom: 0, 
          left: 0, 
          width: 8, 
          height: 8, 
          cursor: "nesw-resize", 
          backgroundColor: "#3a86ff",
          touchAction: "none",
          zIndex: 1001,
          borderRadius: "30px 30px 30px 30px",
        }}
        onMouseDown={handleResizeMouseDown("bottom-left")}
        onTouchStart={handleResizeTouchStart("bottom-left")}
      />
      <div
        style={{ 
          position: "absolute", 
          bottom: 0, 
          right: 0, 
           width: 8, 
          height: 8, 
          cursor: "nwse-resize", 
          backgroundColor: "#3a86ff",
          touchAction: "none",
          zIndex: 1001,
          borderRadius: "30px 30px 30px 30px",
        }}
        onMouseDown={handleResizeMouseDown("bottom-right")}
        onTouchStart={handleResizeTouchStart("bottom-right")}
      />
    </div>
  );
};

export default TranslationDisplay;