import React, { Dispatch, SetStateAction, useCallback, useState } from 'react';
import Konva from 'konva';
import MainToolbar from './Toolbar/MainToolbar';
import {
  ArrowObject,
  BackgroundLineStyle,
  DrawingLine,
  ImageObject,
  Position,
  ScaleObject,
  ScaleType,
  TextHighlightRange,
  ShapeObject,
  TextObject,
  Tool,
} from '../types/types';
import { MediaElement as MediaElementType } from '../types/whiteboard';
import WhiteboardCanvas from './Toolbar/WhiteboardCanvas';
import TopToolbar from './Toolbar/TopToolbar';
import { TextInput } from './TextInput';
import { Line } from 'react-konva';

const DEFAULT_FONT_FAMILY = 'Arial, sans-serif';
const DEFAULT_HIGHLIGHT_PADDING = 6;
const DEFAULT_HIGHLIGHT_ALPHA = 0.35;

const toHighlightColor = (inputColor: string) => {
  if (!inputColor) {
    return `rgba(255, 255, 0, ${DEFAULT_HIGHLIGHT_ALPHA})`;
  }

  const color = inputColor.trim();

  if (color.startsWith('#')) {
    let hex = color.slice(1);
    if (hex.length === 3) {
      hex = hex
        .split('')
        .map((char) => char + char)
        .join('');
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${DEFAULT_HIGHLIGHT_ALPHA})`;
    }
  }

  const rgbMatch = color.match(/^rgba?\((.+)\)$/i);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(',').map((part) => part.trim());
    if (parts.length >= 3) {
      const [r, g, b] = parts;
      return `rgba(${r}, ${g}, ${b}, ${DEFAULT_HIGHLIGHT_ALPHA})`;
    }
  }

  return `rgba(255, 255, 0, ${DEFAULT_HIGHLIGHT_ALPHA})`;
};

// Add rotation to ShapeObject
declare module './Canvas' {
  interface ShapeObject {
    rotation?: number;
  }
}



// Main KonvaWhiteboard Component
const KonvaWhiteboard: React.FC<{
  lines: DrawingLine[];
  setLines: React.Dispatch<React.SetStateAction<DrawingLine[]>>;
  shapes: ShapeObject[];
  setShapes: React.Dispatch<React.SetStateAction<ShapeObject[]>>;
  texts: TextObject[];
  setTexts: React.Dispatch<React.SetStateAction<TextObject[]>>;
  arrows: ArrowObject[];
  setArrows: React.Dispatch<React.SetStateAction<ArrowObject[]>>;
  images: ImageObject[];
  setImages: React.Dispatch<React.SetStateAction<ImageObject[]>>;
  tool: Tool;
  setTool: React.Dispatch<React.SetStateAction<Tool>>;
  brushSize: number;
  setBrushSize: React.Dispatch<React.SetStateAction<number>>;
  color: string;
  setColor: React.Dispatch<React.SetStateAction<string>>;
  scale: number;
  setScale: React.Dispatch<React.SetStateAction<number>>;
  position: Position;
  setPosition: React.Dispatch<React.SetStateAction<Position>>;
  isDrawing: boolean;
  setIsDrawing: React.Dispatch<React.SetStateAction<boolean>>;
  selectedShapeId: string | null;
  setSelectedShapeId: React.Dispatch<React.SetStateAction<string | null>>;
  backgroundColor: string;
  backgroundImage: string | null;
  backgroundLineStyle: BackgroundLineStyle;
  setBackgroundColor: React.Dispatch<React.SetStateAction<string>>;
  onClearAll: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onImageUpload: (files: FileList) => void;
  saveToHistory: () => void;
  scales: ScaleObject[];
  setScales: React.Dispatch<React.SetStateAction<ScaleObject[]>>;
  onCreateScale: (scaleId: string) => void;
   mediaElements?: MediaElementType[]; // Make optional if not always needed
  setMediaElements?: Dispatch<SetStateAction<MediaElementType[]>>;
  selectedScaleId: string | null;
  setSelectedScaleId: React.Dispatch<React.SetStateAction<string | null>>;
   onTouchStart?: (e: any) => void;
  onTouchMove?: (e: any) => void;
  onTouchEnd?: (e: any) => void;
}> = (props) => {
  // Use props instead of internal state
  const {
    lines,
    setLines,
    shapes,
    setShapes,
    texts,
    setTexts,
    arrows,
    setArrows,
    images,
    setImages,
    tool,
    setTool,
    brushSize,
    setBrushSize,
    color,
    setColor,
    scale,
    setScale,
    position,
    setPosition,
    isDrawing,
    setIsDrawing,
    selectedShapeId,
    setSelectedShapeId,
    backgroundColor,
    backgroundImage,
    backgroundLineStyle,
    setBackgroundColor,
    onClearAll,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    onImageUpload,
    saveToHistory,
    scales,
    setScales,
    onCreateScale,
    selectedScaleId,
    setSelectedScaleId,
  } = props;

  const [startPoint, setStartPoint] = useState<Position>({ x: 0, y: 0 });
  const [textInputPosition, setTextInputPosition] = useState<Position | null>(
    null,
  );

  const [textSelectionState, setTextSelectionState] = useState<{
    textId: string;
    startIndex: number;
    endIndex: number;
  } | null>(null);

  const measurementCanvasRef = React.useRef<HTMLCanvasElement | null>(null);


  // PERFORMANCE: Optimize Konva stage config
const stageConfig = React.useMemo(() => ({
  width: window.innerWidth,
  height: window.innerHeight,
  draggable: false,
  // Enable hardware acceleration
  listening: true,
  // Reduce overhead
  preventDefault: false,
}), []);

// PERFORMANCE: Memoize line rendering
const MemoizedLines = React.memo(({ lines }: { lines: DrawingLine[] }) => {
  return (
    <>
      {lines.map((line) => (
        <Line
          key={line.id}
          points={line.points}
          stroke={line.color}
          strokeWidth={line.brushSize}
          tension={0.5}
          lineCap="round"
          lineJoin="round"
          globalCompositeOperation={
            line.tool === 'eraser' ? 'destination-out' : 'source-over'
          }
          // PERFORMANCE: Enable perfect drawing hint
          perfectDrawEnabled={false}
          shadowForStrokeEnabled={false}
        />
      ))}
    </>
  );
});

// PERFORMANCE: Additional CSS optimizations to add to your component's container
const optimizedContainerStyle = {
  touchAction: 'none',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  MozUserSelect: 'none',
  msUserSelect: 'none',
  // Enable hardware acceleration
  transform: 'translate3d(0, 0, 0)',
  willChange: 'transform',
  // Reduce layout thrashing
  contain: 'layout style paint',
} as React.CSSProperties;

// Cache stage bounds to avoid repeated getBoundingClientRect calls
const stageBoundsRef = React.useRef<DOMRect | null>(null);

// Update stage bounds cache when needed
React.useEffect(() => {
  const updateStageBounds = () => {
    const stageContainer = document.querySelector('.konvajs-content');
    if (stageContainer) {
      stageBoundsRef.current = stageContainer.getBoundingClientRect();
    }
  };

  updateStageBounds();
  window.addEventListener('resize', updateStageBounds);
  window.addEventListener('scroll', updateStageBounds);

  return () => {
    window.removeEventListener('resize', updateStageBounds);
    window.removeEventListener('scroll', updateStageBounds);
  };
}, []);

  const measureTextDimensions = React.useCallback(
    (content: string, fontSize: number, fontFamily = DEFAULT_FONT_FAMILY) => {
      if (!measurementCanvasRef.current) {
        measurementCanvasRef.current = document.createElement('canvas');
      }
      const ctx = measurementCanvasRef.current.getContext('2d');
      if (!ctx) {
        const fallbackHeight = fontSize * 1.2;
        return {
          width: content.length * (fontSize * 0.6),
          height: fallbackHeight,
        };
      }
      ctx.font = `${fontSize}px ${fontFamily}`;
      const metrics = ctx.measureText(content || ' ');
      const height =
        metrics.actualBoundingBoxAscent && metrics.actualBoundingBoxDescent
          ? metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent
          : fontSize * 1.2;

      return {
        width: metrics.width,
        height,
      };
    },
    [],
  );

  // Helper function to find character index at a given x position within text
  const findCharacterIndexAtX = React.useCallback(
    (
      text: string,
      x: number,
      fontSize: number,
      fontFamily: string = DEFAULT_FONT_FAMILY,
    ): number => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return 0;

      ctx.font = `${fontSize}px ${fontFamily}`;
      let currentX = 0;

      for (let i = 0; i < text.length; i++) {
        const charWidth = ctx.measureText(text[i]).width;
        if (currentX + charWidth / 2 > x) {
          return i;
        }
        currentX += charWidth;
      }

      return text.length;
    },
    [],
  );

  const findTextAtPosition = React.useCallback(
    (x: number, y: number) => {
      for (let idx = texts.length - 1; idx >= 0; idx -= 1) {
        const textObj = texts[idx];
        const { width, height } = (() => {
          if (textObj.width && textObj.height) {
            return { width: textObj.width, height: textObj.height };
          }
          return measureTextDimensions(
            textObj.text,
            textObj.fontSize,
            textObj.fontFamily,
          );
        })();

        const padding = textObj.highlightPadding ?? DEFAULT_HIGHLIGHT_PADDING;
        const left = textObj.x - padding;
        const top = textObj.y - padding;
        const right = left + width + padding * 2;
        const bottom = top + height + padding * 2;

        if (x >= left && x <= right && y >= top && y <= bottom) {
          // Calculate relative position within text
          const relativeX = x - textObj.x;
          const characterIndex = findCharacterIndexAtX(
            textObj.text,
            relativeX,
            textObj.fontSize,
            textObj.fontFamily,
          );
          return {
            index: idx,
            width,
            height,
            characterIndex,
            textObj,
          };
        }
      }
      return null;
    },
    [texts, measureTextDimensions, findCharacterIndexAtX],
  );

  const isScaleTool = (currentTool: Tool): boolean => {
    const scaleTools: ScaleType[] = [
      'ruler',
      'protractor',
      'compass',
      '45 Set square',
      '60 Set square',
    ];
    return scaleTools.includes(currentTool as ScaleType);
  };

  // Helper function to find the nearest ruler edge and snap point
  const findRulerSnap = (
    mouseX: number,
    mouseY: number,
    isDrawing: boolean = false,
    startPoint?: Position,
  ): Position | null => {
    const rulers = scales.filter((s) => s.scaleType === 'ruler');
    const tolerance = 15;

    for (const ruler of rulers) {
      // Check if within ruler's vicinity
      if (
        mouseX >= ruler.x - tolerance &&
        mouseX <= ruler.x + ruler.width + tolerance &&
        mouseY >= ruler.y - tolerance &&
        mouseY <= ruler.y + ruler.height + tolerance
      ) {
        const distToTop = Math.abs(mouseY - ruler.y);
        const distToBottom = Math.abs(mouseY - (ruler.y + ruler.height));

        // For line drawing, prefer snapping to the ruler's length (top or bottom edge)
        if (distToTop <= tolerance || distToBottom <= tolerance) {
          // Snap to top or bottom edge, but keep X coordinate for straight line
          const snapY =
            distToTop < distToBottom ? ruler.y : ruler.y + ruler.height;

          // Constrain X to ruler bounds for better line drawing
          let constrainedX = mouseX;
          if (mouseX < ruler.x) constrainedX = ruler.x;
          if (mouseX > ruler.x + ruler.width)
            constrainedX = ruler.x + ruler.width;

          return { x: constrainedX, y: snapY };
        }

        // For initial click, also allow snapping to sides
        if (!isDrawing) {
          const distToLeft = Math.abs(mouseX - ruler.x);
          const distToRight = Math.abs(mouseX - (ruler.x + ruler.width));

          const minDist = Math.min(
            distToTop,
            distToBottom,
            distToLeft,
            distToRight,
          );

          if (minDist < tolerance) {
            if (minDist === distToLeft) {
              return { x: ruler.x, y: mouseY };
            } else if (minDist === distToRight) {
              return { x: ruler.x + ruler.width, y: mouseY };
            }
          }
        }
      }
    }

    return null;
  };

  const [snapDirection, setSnapDirection] = useState<
    'horizontal' | 'vertical' | null
  >(null);

  // Unified pointer down handler for both mouse and touch
const handlePointerDown = useCallback(
  (e: Konva.KonvaEventObject<PointerEvent | TouchEvent>) => {
    // Prevent default behavior for touch events
    if ('touches' in e.evt) {
      e.evt.preventDefault();
    }

    // If scales exist, disable all drawing tools
    if (isScaleTool(tool)) {
      return;
    }

    const stage = e.target.getStage();
    if (!stage) return;
    
    // OPTIMIZED: Get correct position for both mouse and touch
    let pos;
    if ('touches' in e.evt) {
      // Touch event - use cached bounds for better performance
      if (e.evt.touches.length === 0) return;
      const touch = e.evt.touches[0];
      
      // Use cached bounds or fallback to getBoundingClientRect
      const stageBox = stageBoundsRef.current || stage.container().getBoundingClientRect();
      if (!stageBoundsRef.current) {
        stageBoundsRef.current = stageBox;
      }
      
      pos = {
        x: touch.clientX - stageBox.left,
        y: touch.clientY - stageBox.top
      };
    } else {
      // Mouse event - use Konva's built-in method
      pos = stage.getPointerPosition();
    }
    
    if (!pos) return;

    if (tool === 'highlighter') {
      const x = (pos.x - position.x) / scale;
      const y = (pos.y - position.y) / scale;
      const textHit = findTextAtPosition(x, y);

      if (textHit && textHit.characterIndex !== undefined) {
        setTextSelectionState({
          textId: textHit.textObj.id,
          startIndex: textHit.characterIndex,
          endIndex: textHit.characterIndex,
        });
        setIsDrawing(true);
      }
      return;
    }

    if (tool === 'text') {
      console.log('Text tool pointer down at', pos);
      setTextInputPosition(null);
      setTimeout(() => {
        setTextInputPosition({ x: pos.x, y: pos.y });
      }, 0);
      return;
    }

    // All other tool logic
    let x = (pos.x - position.x) / scale;
    let y = (pos.y - position.y) / scale;

    if (tool === 'line' || tool === 'pen') {
      const snapPoint = findRulerSnap(x, y, false);
      if (snapPoint) {
        setSnapDirection(
          Math.abs(snapPoint.y - y) < Math.abs(snapPoint.x - x)
            ? 'horizontal'
            : 'vertical',
        );
      } else {
        setSnapDirection(null);
      }
    }

    setIsDrawing(true);
    setStartPoint({ x, y });

    if (tool === 'pen' || tool === 'eraser') {
      const id = Date.now().toString();
      const newLine: DrawingLine = {
        id,
        points: [x, y],
        color: tool === 'eraser' ? '#ffffff' : color,
        brushSize,
        tool,
      };
      setLines([...lines, newLine]);
    } else if (
      tool === 'rectangle' ||
      tool === 'circle' ||
      tool === 'triangle' ||
      tool === 'star' ||
      tool === 'hexagon' ||
      tool === 'pentagon' ||
      tool === 'trapezium' ||
      tool === 'semicircle' ||
      tool === 'round_rectangle' ||
      tool === 'parallelogram' ||
      tool === 'cylinder' ||
      tool === 'cube' ||
      tool === 'cone' ||
      tool === 'sphere' ||
      tool === 'prism'
    ) {
      const id = Date.now().toString();
      const newShape: ShapeObject = {
        id,
        type: tool,
        x,
        y,
        width: 0,
        height: 0,
        color,
        strokeWidth: brushSize,
      };
      setShapes([...shapes, newShape]);
    } else if (tool === 'line' || tool === 'arrow') {
      const id = Date.now().toString();
      const newArrow: ArrowObject = {
        id,
        points: [x, y, x, y],
        color,
        strokeWidth: brushSize,
      };
      setArrows([...arrows, newArrow]);
    }
  },
  [
    tool,
    brushSize,
    color,
    lines,
    shapes,
    arrows,
    position,
    scale,
    setIsDrawing,
    setStartPoint,
    setLines,
    setShapes,
    setArrows,
    findTextAtPosition,
    setTextSelectionState,
    findRulerSnap,
    setSnapDirection,
  ],
);

  // Unified pointer move handler for both mouse and touch
 const lastProcessedTimeRef = React.useRef<number>(0);
const pendingPointsRef = React.useRef<Array<{x: number, y: number}>>([]);

const handlePointerMove = useCallback(
  (e: Konva.KonvaEventObject<PointerEvent | TouchEvent>) => {
    // Prevent default behavior for touch events
    if ('touches' in e.evt) {
      e.evt.preventDefault();
    }

    // If scales exist, disable all drawing tools
    if (isScaleTool(tool)) {
      return;
    }

    if (!isDrawing) return;

    const stage = e.target.getStage();
    if (!stage) return;

    // OPTIMIZED: Get correct position for both mouse and touch
    let pos;
    if ('touches' in e.evt) {
      // Touch event - use cached bounds for better performance
      if (e.evt.touches.length === 0) return;
      const touch = e.evt.touches[0];
      
      const stageBox = stageBoundsRef.current || stage.container().getBoundingClientRect();
      if (!stageBoundsRef.current) {
        stageBoundsRef.current = stageBox;
      }
      
      pos = {
        x: touch.clientX - stageBox.left,
        y: touch.clientY - stageBox.top
      };
    } else {
      // Mouse event - use Konva's built-in method
      pos = stage.getPointerPosition();
    }
    
    if (!pos) return;

    let x = (pos.x - position.x) / scale;
    let y = (pos.y - position.y) / scale;

    if (tool === 'highlighter' && textSelectionState) {
      const textObj = texts.find((t) => t.id === textSelectionState.textId);
      if (textObj) {
        const textHit = findTextAtPosition(x, y);
        if (textHit && textHit.textObj.id === textSelectionState.textId) {
          setTextSelectionState({
            ...textSelectionState,
            endIndex: textHit.characterIndex,
          });
        } else {
          const relativeX = x - textObj.x;
          const characterIndex = findCharacterIndexAtX(
            textObj.text,
            relativeX,
            textObj.fontSize,
            textObj.fontFamily,
          );
          const clampedIndex = Math.max(
            0,
            Math.min(characterIndex, textObj.text.length),
          );
          setTextSelectionState({
            ...textSelectionState,
            endIndex: clampedIndex,
          });
        }
      }
      return;
    }

    if (tool === 'pen' || tool === 'eraser') {
      if (tool === 'pen') {
        const snapPoint = findRulerSnap(x, y, true, startPoint);
        if (snapPoint) {
          x = snapPoint.x;
          y = snapPoint.y;
        }
      }
      
      // OPTIMIZED: Batch point updates for smoother drawing
      const lastLine = lines[lines.length - 1];
      if (lastLine) {
        // Use requestAnimationFrame for smoother updates
        const now = performance.now();
        const timeSinceLastUpdate = now - lastProcessedTimeRef.current;
        
        // Process every frame (16.67ms at 60fps) or accumulate points
        if (timeSinceLastUpdate >= 16) {
          pendingPointsRef.current.push({x, y});
          
          const newLines = [...lines];
          const allNewPoints = pendingPointsRef.current.flatMap(p => [p.x, p.y]);
          newLines[newLines.length - 1] = {
            ...lastLine,
            points: [...lastLine.points, ...allNewPoints],
          };
          setLines(newLines);
          
          pendingPointsRef.current = [];
          lastProcessedTimeRef.current = now;
        } else {
          // Accumulate points for next batch
          pendingPointsRef.current.push({x, y});
        }
      }
    } else if (tool === 'line' || tool === 'arrow') {
      const lastArrow = arrows[arrows.length - 1];
      if (lastArrow) {
        const points = [startPoint.x, startPoint.y, x, y];

        if (tool === 'line') {
          const snapPoint = findRulerSnap(x, y, true, startPoint);
          if (snapPoint) {
            x = snapPoint.x;
            y = snapPoint.y;
          }
        }

        const updatedArrow: ArrowObject = {
          ...lastArrow,
          points,
        };
        setArrows([...arrows.slice(0, -1), updatedArrow]);
      }
    } else if (
      tool === 'rectangle' ||
      tool === 'circle' ||
      tool === 'triangle' ||
      tool === 'star' ||
      tool === 'hexagon' ||
      tool === 'pentagon' ||
      tool === 'trapezium' ||
      tool === 'semicircle' ||
      tool === 'round_rectangle' ||
      tool === 'parallelogram' ||
      tool === 'cylinder' ||
      tool === 'cube' ||
      tool === 'cone' ||
      tool === 'sphere' ||
      tool === 'prism'
    ) {
      if (shapes.length === 0) return;
      const width = x - startPoint.x;
      const height = y - startPoint.y;
      const lastShape = shapes[shapes.length - 1];
      const updatedShape: ShapeObject = {
        ...lastShape,
        x: startPoint.x,
        y: startPoint.y,
        width,
        height,
      };
      setShapes([...shapes.slice(0, -1), updatedShape]);
    }
  },
  [
    isDrawing,
    tool,
    lines,
    arrows,
    shapes,
    startPoint,
    position,
    scale,
    color,
    brushSize,
    setLines,
    setArrows,
    setShapes,
    textSelectionState,
    findTextAtPosition,
    texts,
    findCharacterIndexAtX,
    findRulerSnap,
  ],
);

  // Unified pointer up handler for both mouse and touch
  const handlePointerUp = useCallback(() => {
    // If scales exist, disable all drawing tools
    if (isScaleTool(tool)) {
      return;
    }

    // Apply highlight if text selection is complete
    if (tool === 'highlighter' && textSelectionState) {
      const { textId, startIndex, endIndex } = textSelectionState;
      const start = Math.min(startIndex, endIndex);
      const end = Math.max(startIndex, endIndex);

      if (start !== end) {
        const highlightColor = toHighlightColor(color);
        setTexts((prevTexts) => {
          return prevTexts.map((textObj) => {
            if (textObj.id !== textId) return textObj;

            const existingRanges = textObj.highlightRanges || [];
            const rangeExists = existingRanges.some(
              (range) => range.start === start && range.end === end,
            );

            if (rangeExists) {
              const newRanges = existingRanges.filter(
                (range) => !(range.start === start && range.end === end),
              );
              return {
                ...textObj,
                highlightRanges: newRanges.length > 0 ? newRanges : undefined,
              };
            } else {
              const newRange: TextHighlightRange = {
                start,
                end,
                color: highlightColor,
              };
              return {
                ...textObj,
                highlightRanges: [...existingRanges, newRange],
              };
            }
          });
        });
        saveToHistory();
      }

      setTextSelectionState(null);
    }

    setIsDrawing(false);
    pendingPointsRef.current = []; // reset any buffered stroke points
    lastProcessedTimeRef.current = 0;
    saveToHistory();
  }, [
    isDrawing,
    setIsDrawing,
    saveToHistory,
    tool,
    textSelectionState,
    color,
    setTexts,
  ]);

  // Touch-specific handlers that call the unified handlers
  const handleTouchStart = useCallback(
    (e: Konva.KonvaEventObject<TouchEvent>) => {
      handlePointerDown(e as any);
    },
    [handlePointerDown]
  );

  const handleTouchMove = useCallback(
    (e: Konva.KonvaEventObject<TouchEvent>) => {
      handlePointerMove(e as any);
    },
    [handlePointerMove]
  );

  const handleTouchEnd = useCallback(() => {
    handlePointerUp();
  }, [handlePointerUp]);

  // Mouse handlers that call the unified handlers
  const handleMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      handlePointerDown(e as any);
    },
    [handlePointerDown]
  );

  const handleMouseMove = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      handlePointerMove(e as any);
    },
    [handlePointerMove]
  );

  const handleMouseUp = useCallback(() => {
    handlePointerUp();
  }, [handlePointerUp]);

  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      // If scales exist, disable zoom/pan
      if (isScaleTool(tool)) {
        return;
      }

      e.evt.preventDefault();

      const stage = e.target.getStage();
      if (!stage) return;

      const oldScale = scale;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const mousePointTo = {
        x: (pointer.x - position.x) / oldScale,
        y: (pointer.y - position.y) / oldScale,
      };

      const newScale = e.evt.deltaY > 0 ? oldScale * 0.9 : oldScale * 1.1;
      setScale(Math.max(0.1, Math.min(3, newScale)));

      const newPos = {
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      };
      setPosition(newPos);
    },
    [scale, position, setScale, setPosition],
  );

  const handleTextDblClick = useCallback(
    (textId: string) => {
      const textObj = texts.find((t) => t.id === textId);
      if (textObj) {
        // setEditingTextId(textId); // This line is removed
      }
    },
    [texts],
  );

  const handleZoomIn = useCallback(() => {
    // If scales exist, disable zoom
    if (isScaleTool(tool)) {
      return;
    }

    setScale(Math.min(3, scale * 1.2));
  }, [scale, setScale, scales]);

  const handleZoomOut = useCallback(() => {
    // If scales exist, disable zoom
    if (isScaleTool(tool)) {
      return;
    }

    setScale(Math.max(0.1, scale / 1.2));
  }, [scale, setScale, scales]);

  const handleResetView = useCallback(() => {
    // If scales exist, disable view reset
    if (isScaleTool(tool)) {
      return;
    }

    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [setScale, setPosition, scales]);

  // Delete selected shape
  const handleDeleteShape = useCallback(() => {
    // If scales exist, disable shape deletion
    if (isScaleTool(tool)) {
      return;
    }

    if (selectedShapeId) {
      setShapes(shapes.filter((s) => s.id !== selectedShapeId));
      setSelectedShapeId(null);
      saveToHistory(); // Save state after deleting shape
    }
  }, [
    selectedShapeId,
    shapes,
    setShapes,
    setSelectedShapeId,
    saveToHistory,
    scales,
  ]);

  // Rotate selected shape
  const handleRotateShape = useCallback(() => {
    // If scales exist, disable shape rotation
    if (isScaleTool(tool)) {
      return;
    }

    if (selectedShapeId) {
      setShapes(
        shapes.map((s) =>
          s.id === selectedShapeId
            ? { ...s, rotation: ((s.rotation || 0) + 15) % 360 }
            : s,
        ),
      );
      saveToHistory(); // Save state after rotating shape
    }
  }, [selectedShapeId, shapes, setShapes, saveToHistory, scales]);

  // Delete selected scale
  const handleDeleteScale = useCallback(() => {
    if (selectedScaleId) {
      setScales(scales.filter((s) => s.id !== selectedScaleId));
      setSelectedScaleId(null);
      saveToHistory();
    }
  }, [selectedScaleId, scales, setScales, setSelectedScaleId, saveToHistory]);

  // Rotate selected scale
  const handleRotateScale = useCallback(() => {
    if (selectedScaleId) {
      setScales(
        scales.map((s) =>
          s.id === selectedScaleId
            ? { ...s, rotation: ((s.rotation || 0) + 15) % 360 }
            : s,
        ),
      );
      saveToHistory();
    }
  }, [selectedScaleId, scales, setScales, saveToHistory]);

  // Create a drawable shape from the selected scale
  const handleCreateShapeFromScale = useCallback(() => {
    if (!selectedScaleId) return;
    const scaleObj = scales.find((s) => s.id === selectedScaleId);
    if (!scaleObj) return;

    const nowId = Date.now().toString();
    const baseShape: Partial<ShapeObject> = {
      id: nowId,
      x: scaleObj.x,
      y: scaleObj.y,
      color,
      strokeWidth: brushSize,
      rotation: scaleObj.rotation || 0,
    };

    let newShape: ShapeObject | null = null;

    const w = scaleObj.width;
    const h = scaleObj.height;

    switch (String(scaleObj.scaleType).toLowerCase()) {
      case 'ruler':
        newShape = {
          ...(baseShape as ShapeObject),
          type: 'rectangle',
          width: w,
          height: h,
        };
        break;
      case 'protractor':
        newShape = {
          ...(baseShape as ShapeObject),
          type: 'semicircle',
          width: w,
          height: h,
        };
        break;
      case 'compass': {
        const size = Math.min(w, h);
        newShape = {
          ...(baseShape as ShapeObject),
          type: 'circle',
          width: size,
          height: size,
        };
        break;
      }
      case '45 set square':
      case '60 set square':
        newShape = {
          ...(baseShape as ShapeObject),
          type: 'triangle',
          width: w,
          height: h,
        };
        break;
      default:
        newShape = {
          ...(baseShape as ShapeObject),
          type: 'rectangle',
          width: w,
          height: h,
        };
    }

    if (newShape) {
      setShapes((prev) => [...prev, newShape]);
      saveToHistory();
    }
  }, [selectedScaleId, scales, color, brushSize, setShapes, saveToHistory]);

  // Handle completion of new text input
  const handleTextInputComplete = useCallback(
    (text: string) => {
      // If scales exist, disable text input
      if (isScaleTool(tool)) {
        return;
      }

      if (textInputPosition) {
        const id = Date.now().toString();
        const newText: TextObject = {
          id,
          x: textInputPosition.x,
          y: textInputPosition.y,
          text,
          fontSize: brushSize * 3,
          color,
        };
        setTexts([...texts, newText]);
        setTextInputPosition(null);
        saveToHistory(); // Save state when text is added
        setTool('select');
      }
    },
    [
      textInputPosition,
      brushSize,
      color,
      texts,
      setTexts,
      setTextInputPosition,
      setTool,
      saveToHistory,
      scales,
    ],
  );

  // Handle cancel of new text input
  const handleTextInputCancel = useCallback(() => {
    setTextInputPosition(null);
  }, []);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If scales exist, disable keyboard shortcuts for shapes
      if (isScaleTool(tool)) {
        return;
      }

      if (!selectedShapeId) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        handleDeleteShape();
      } else if (e.key.toLowerCase() === 'r') {
        handleRotateShape();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedShapeId, handleDeleteShape, handleRotateShape, scales]);

  const getGuidelineColor = React.useCallback((color: string): string => {
    if (!color.startsWith('#')) {
      return 'rgba(0, 0, 0, 0.12)';
    }
    const hex = color.replace('#', '');
    if (hex.length !== 6) {
      return 'rgba(0, 0, 0, 0.12)';
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness < 140
      ? 'rgba(255, 255, 255, 0.3)'
      : 'rgba(0, 0, 0, 0.12)';
  }, []);

  const backgroundOverlayStyle = React.useMemo(() => {
    const style: React.CSSProperties = {};

    if (backgroundImage) {
      style.backgroundImage = `url(${backgroundImage})`;
      style.backgroundSize = 'cover';
      style.backgroundPosition = 'center';
      style.backgroundRepeat = 'no-repeat';
    } else {
      const lineColor = getGuidelineColor(backgroundColor);
      style.backgroundColor = backgroundColor;
      switch (backgroundLineStyle) {
        case 'horizontal':
          style.backgroundImage = `linear-gradient(${lineColor} 1px, transparent 1px)`;
          style.backgroundSize = '100% 40px';
          break;
        case 'vertical':
          style.backgroundImage = `linear-gradient(90deg, ${lineColor} 1px, transparent 1px)`;
          style.backgroundSize = '40px 100%';
          break;
        case 'both':
          style.backgroundImage = `
            linear-gradient(${lineColor} 1px, transparent 1px),
            linear-gradient(90deg, ${lineColor} 1px, transparent 1px)
          `;
          style.backgroundSize = '100% 40px, 40px 100%';
          break;
        default:
          style.backgroundImage = undefined;
          style.backgroundSize = undefined;
      }
    }

    return style;
  }, [
    backgroundColor,
    backgroundImage,
    backgroundLineStyle,
    getGuidelineColor,
  ]);

  return (
    <div
      className="w-full h-screen relative overflow-hidden"
      style={{ backgroundColor: backgroundImage ? undefined : backgroundColor , touchAction: 'none'}}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ ...backgroundOverlayStyle, zIndex: 0 }}
      />
      <div className="absolute inset-0" style={{ zIndex: 1 }}>
        <WhiteboardCanvas
          lines={lines}
          texts={texts}
          shapes={shapes}
          arrows={arrows}
          images={images}
          scale={scale}
          position={position}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onWheel={handleWheel}
          onTextDblClick={handleTextDblClick}
          selectedShapeId={selectedShapeId}
          setSelectedShapeId={setSelectedShapeId}
          selectedScaleId={selectedScaleId}
          setSelectedScaleId={setSelectedScaleId}
          setShapes={setShapes}
          setImages={setImages}
          scales={scales}
          setScales={setScales}
          saveToHistory={saveToHistory}
        />
      </div>
      {/* Floating controls for selected shape */}
      {selectedShapeId &&
        (() => {
          const shape = shapes.find((s) => s.id === selectedShapeId);
          if (!shape) return null;
          const left = shape.x + (shape.width || 0) + 20;
          const top = shape.y;
          return (
            <div
              style={{
                position: 'absolute',
                left,
                top,
                zIndex: 30,
                display: 'flex',
                gap: 8,
              }}
            >
              <button
                onClick={handleRotateShape}
                title="Rotate"
                className="bg-white border rounded-full p-1 shadow hover:bg-blue-100"
              >
                &#8635;
              </button>
              <button
                onClick={handleDeleteShape}
                title="Delete"
                className="bg-white border rounded-full p-1 shadow hover:bg-red-100"
              >
                &#128465;
              </button>
            </div>
          );
        })()}

      {/* Floating controls for selected scale */}
      {selectedScaleId &&
        (() => {
          const scaleObj = scales.find((s) => s.id === selectedScaleId);
          if (!scaleObj) return null;
          const left = scaleObj.x + (scaleObj.width || 0) + 20;
          const top = scaleObj.y;
          return (
            <div
              style={{
                position: 'absolute',
                left,
                top,
                zIndex: 30,
                display: 'flex',
                gap: 8,
              }}
            >
              <button
                onClick={handleCreateShapeFromScale}
                title="Create Shape"
                className="bg-white border rounded-full p-1 shadow hover:bg-green-100"
              >
                ➕
              </button>
              <button
                onClick={handleRotateScale}
                title="Rotate Scale"
                className="bg-white border rounded-full p-1 shadow hover:bg-blue-100"
              >
                &#8635;
              </button>
              <button
                onClick={handleDeleteScale}
                title="Delete Scale"
                className="bg-white border rounded-full p-1 shadow hover:bg-red-100"
              >
                &#128465;
              </button>
            </div>
          );
        })()}

      {/* Show TextInput for new text */}
      {textInputPosition && (
        <TextInput
          position={textInputPosition}
          onComplete={handleTextInputComplete}
          onCancel={handleTextInputCancel}
          color={color}
          fontSize={brushSize * 3}
          width={200}
          height={50}
          onResize={() => {}}
          isSelected={false}
          textSelectionState={textSelectionState}
          setTexts={setTexts}
        />
      )}

      <TopToolbar
        tool={tool}
        onToolChange={setTool}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
        scale={scale}
        color={color}
        onColorChange={setColor}
        onShare={() => {}}
      />

      {/* <MainToolbar
        tool={tool}
        onToolChange={setTool}
        brushSize={brushSize}
        onBrushSizeChange={setBrushSize}
        onUndo={onUndo}
        onRedo={onRedo}
        canUndo={canUndo}
        canRedo={canRedo}
        onClearCanvas={onClearAll}
        onImageUpload={onImageUpload}
        onBackgroundColorChange={setBackgroundColor}
        setScales={setScales}
        onCreateScale={onCreateScale}
        setSelectedScaleId={setSelectedScaleId}
      /> */}
    </div>
  );
};

export default KonvaWhiteboard;