import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  CSSProperties,
} from "react";
import scenic14 from "../assets/images/scenic14.jpg";

interface CurtainRevealBoxProps {
  children: React.ReactNode;
  isRevealed: boolean;
  onReveal?: () => void;
  onHide?: () => void;
  onCurtainDirectionChange?: (direction: string, progress: number) => void;
}

type Direction = "top" | "bottom" | "left" | "right";

const CurtainRevealBox: React.FC<CurtainRevealBoxProps> = ({
  children,
  isRevealed,
  onReveal,
  onHide,
  onCurtainDirectionChange,
}) => {
  const [dragProgress, setDragProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragDirection, setDragDirection] = useState<Direction>("top");
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  // ✅ ENHANCED TOUCH HANDLERS FOR ANDROID TV
  const handleDragStart = useCallback((direction: Direction, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setIsDragging(true);
    setDragDirection(direction);
    setDragProgress(0);
  }, []);

  const handleDragMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!isDragging || !containerRef.current) return;

    // ✅ PREVENT DEFAULT FOR ANDROID TV SCROLL
    e.preventDefault();
    
    if (frameRef.current !== null) return;

    const event = e;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;

      const rect = containerRef.current!.getBoundingClientRect();
      const clientX = 'touches' in event ? event.touches[0]?.clientX ?? 0 : event.clientX;
      const clientY = 'touches' in event ? event.touches[0]?.clientY ?? 0 : event.clientY;

      let progress = 0;
      switch (dragDirection) {
        case "top":
          progress = (clientY - rect.top) / rect.height;
          break;
        case "bottom":
          progress = (rect.bottom - clientY) / rect.height;
          break;
        case "left":
          progress = (clientX - rect.left) / rect.width;
          break;
        case "right":
          progress = (rect.right - clientX) / rect.width;
          break;
      }

      const clamped = Math.min(Math.max(progress, 0), 1);
      setDragProgress(clamped);
      onCurtainDirectionChange?.(dragDirection, clamped);
    });
  }, [isDragging, dragDirection, onCurtainDirectionChange]);

  const handleDragEnd = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    if (dragProgress > 0.4) {
      onCurtainDirectionChange?.(dragDirection, 1);
    }

    setIsDragging(false);
    setDragProgress(0);
  }, [dragProgress, dragDirection, onCurtainDirectionChange]);

  // ✅ FIXED EVENT LISTENERS - Android TV compatible
 useEffect(() => {
  if (!isDragging) return;

  const moveHandler = (e: MouseEvent | TouchEvent) => handleDragMove(e);
  const endHandler = (e: MouseEvent | TouchEvent) => handleDragEnd();

  window.addEventListener("mousemove", moveHandler, false);
  window.addEventListener("mouseup", endHandler, false);
  window.addEventListener("touchmove", moveHandler, false);
  window.addEventListener("touchend", endHandler, false);
  window.addEventListener("touchcancel", endHandler, false);

  return () => {
    window.removeEventListener("mousemove", moveHandler, false);
    window.removeEventListener("mouseup", endHandler, false);
    window.removeEventListener("touchmove", moveHandler, false);
    window.removeEventListener("touchend", endHandler, false);
    window.removeEventListener("touchcancel", endHandler, false);
  };
}, [isDragging, handleDragMove, handleDragEnd]);

  useEffect(() => {
    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isRevealed) {
      onReveal?.();
    } else {
      onHide?.();
    }
  }, [isRevealed, onReveal, onHide]);

  const getImageStyle = (direction: Direction, progress: number): CSSProperties => {
    const p = Math.min(Math.max(progress, 0), 1);

    if (!isDragging) {
      return {
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
      };
    }

    switch (direction) {
      case "top":
        return {
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          transform: `translateY(${p * 100}%) scaleY(${1 - p})`,
          transformOrigin: "top",
          willChange: "transform",
        };
      case "bottom":
        return {
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          transform: `translateY(${-p * 100}%) scaleY(${1 - p})`,
          transformOrigin: "bottom",
          willChange: "transform",
        };
      case "left":
        return {
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          transform: `translateX(${p * 100}%) scaleX(${1 - p})`,
          transformOrigin: "left",
          willChange: "transform",
        };
      case "right":
        return {
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          transform: `translateX(${-p * 100}%) scaleX(${1 - p})`,
          transformOrigin: "right",
          willChange: "transform",
        };
      default:
        return {
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        };
    }
  };

  // ✅ ANDROID TV FRIENDLY BUTTON STYLES
  const buttonClass = `absolute z-[100] w-16 h-16 sm:w-14 sm:h-14 min-w-[60px] min-h-[60px]
    bg-white/95 backdrop-blur-lg border-4 border-emerald-400 
    rounded-3xl shadow-2xl hover:scale-110 active:scale-105 
    transition-all cursor-grab active:cursor-grabbing 
    flex items-center justify-center focus:outline-none focus:ring-4 ring-emerald-300`;

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden touch-none">
      <div className="w-full h-full relative">
        <div className="absolute inset-0 z-[90]">{children}</div>

        {!isRevealed && (
          <div
            className="absolute inset-0 z-[98] overflow-hidden touch-none"
            style={getImageStyle(dragDirection, dragProgress)}
          >
            <img
              src={scenic14}
              alt="Curtain"
              className="w-full h-full object-cover touch-none"
              draggable={false}
            />
          </div>
        )}

        {!isRevealed && !isDragging && (
          <>
            {/* Top Arrow */}
            <button
              onMouseDown={(e) => handleDragStart("top", e)}
              onTouchStart={(e) => handleDragStart("top", e)}
              className={`top-2 sm:top-4 left-1/2 -translate-x-1/2 ${buttonClass}`}
              tabIndex={0}
              aria-label="Drag down to reveal"
            >
              <svg className="w-8 h-8 sm:w-7 sm:h-7 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Bottom Arrow */}
            <button
              onMouseDown={(e) => handleDragStart("bottom", e)}
              onTouchStart={(e) => handleDragStart("bottom", e)}
              className={`bottom-2 sm:bottom-4 left-1/2 -translate-x-1/2 ${buttonClass}`}
              tabIndex={0}
              aria-label="Drag up to reveal"
            >
              <svg className="w-8 h-8 sm:w-7 sm:h-7 text-emerald-600 rotate-180" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Left Arrow */}
            <button
              onMouseDown={(e) => handleDragStart("left", e)}
              onTouchStart={(e) => handleDragStart("left", e)}
              className={`left-2 sm:left-4 top-1/2 -translate-y-1/2 ${buttonClass}`}
              tabIndex={0}
              aria-label="Drag right to reveal"
            >
              <svg className="w-8 h-8 sm:w-7 sm:h-7 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>

            {/* Right Arrow */}
            <button
              onMouseDown={(e) => handleDragStart("right", e)}
              onTouchStart={(e) => handleDragStart("right", e)}
              className={`right-2 sm:right-4 top-1/2 -translate-y-1/2 ${buttonClass}`}
              tabIndex={0}
              aria-label="Drag left to reveal"
            >
              <svg className="w-8 h-8 sm:w-7 sm:h-7 text-emerald-600 rotate-180" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default CurtainRevealBox;
