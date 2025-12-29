import React, { useRef } from 'react';
import {
  Stage,
  Layer,
  Line,
  Text,
  Rect,
  Circle,
  Arrow,
  Ellipse,
  RegularPolygon,
  Arc,
  Star,
  Group,
  Image
} from 'react-konva';
import Konva from 'konva';
import {
  Position,
  DrawingLine,
  TextObject,
  ShapeObject,
  TextHighlightRange,
  ArrowObject,
  ImageObject,
  ScaleObject,
} from '../../types/types';
import GeometryBox from '../GeometryBox';

// Custom hook to load all images
function useLoadedImages(imageObjs: ImageObject[]) {
  const [loadedImages, setLoadedImages] = React.useState<
    (HTMLImageElement | undefined)[]
  >(Array(imageObjs.length).fill(undefined));

  React.useEffect(() => {
    let isMounted = true;
    const newLoadedImages: (HTMLImageElement | undefined)[] = [];
    let loadedCount = 0;
    imageObjs.forEach((imgObj, idx) => {
      const img = new window.Image();
      img.src = imgObj.src;
      img.onload = () => {
        newLoadedImages[idx] = img;
        loadedCount++;
        if (loadedCount === imageObjs.length && isMounted) {
          setLoadedImages([...newLoadedImages]);
        }
      };
      img.onerror = () => {
        newLoadedImages[idx] = undefined;
        loadedCount++;
        if (loadedCount === imageObjs.length && isMounted) {
          setLoadedImages([...newLoadedImages]);
        }
      };
      newLoadedImages[idx] = img;
    });
    return () => {
      isMounted = false;
    };
  }, [imageObjs]);
  return loadedImages;
}

// Custom Konva Image component with touch support
const KonvaImage: React.FC<any> = (props) => {
  const imageRef = useRef<Konva.Image>(null);
  
  return (
    <Image // Fixed: Use Image instead of Konva.Image
      ref={imageRef}
      {...props}
      onTouchStart={props.onTouchStart || props.onDragStart}
      onTouchMove={props.onTouchMove}
      onTouchEnd={props.onTouchEnd || props.onDragEnd}
    />
  );
};


const WhiteboardCanvas: React.FC<{
  lines: DrawingLine[];
  texts: TextObject[];
  shapes: ShapeObject[];
  arrows: ArrowObject[];
  images: ImageObject[];
  scale: number;
  position: Position;
  onMouseDown: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onMouseMove: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onMouseUp: (e: Konva.KonvaEventObject<MouseEvent>) => void;
  onTouchStart?: (e: Konva.KonvaEventObject<TouchEvent>) => void;
  onTouchMove?: (e: Konva.KonvaEventObject<TouchEvent>) => void;
  onTouchEnd?: () => void;
  onWheel: (e: Konva.KonvaEventObject<WheelEvent>) => void;
  onTextDblClick: (textId: string) => void;
  selectedShapeId: string | null;
  setSelectedShapeId: (id: string | null) => void;
  setShapes: (shapes: ShapeObject[]) => void;
  setImages: (images: ImageObject[]) => void;
  scales: ScaleObject[];
  setScales: React.Dispatch<React.SetStateAction<ScaleObject[]>>;
  saveToHistory: () => void;
  selectedScaleId: string | null;
  setSelectedScaleId: (id: string | null) => void;
  textSelectionState?: {
    textId: string;
    startIndex: number;
    endIndex: number;
  } | null;
  setTexts?: React.Dispatch<React.SetStateAction<TextObject[]>>;
}> = ({
  lines,
  texts,
  shapes,
  arrows,
  images,
  scale,
  position,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  onWheel,
  onTextDblClick,
  selectedShapeId,
  setSelectedShapeId,
  setShapes,
  setImages,
  scales,
  setScales,
  saveToHistory,
  selectedScaleId,
  setSelectedScaleId,
  textSelectionState,
  setTexts,
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const layerRef = useRef<Konva.Layer>(null);
  const isDrawingRef = useRef(false);
  const isTouchDrawingRef = useRef(false);
  const currentLineRef = useRef<any>(null);

  // Helper function to measure character positions for partial highlighting
  const measureCharacterPositions = (
    text: string,
    fontSize: number,
    fontFamily: string = 'Arial, sans-serif',
  ): number[] => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];

    ctx.font = `${fontSize}px ${fontFamily}`;
    const positions: number[] = [0];

    for (let i = 0; i < text.length; i++) {
      const charWidth = ctx.measureText(text[i]).width;
      positions.push(positions[positions.length - 1] + charWidth);
    }

    return positions;
  };

  // Prepare loaded images using useImage hook for each imageObj
  const loadedImages = useLoadedImages(images);

  // Helper function to check if a point is near any ruler
  const isNearRuler = (x: number, y: number) => {
    const threshold = 1200;
    return scales.some((scale) => {
      if (scale.scaleType !== 'ruler') return false;

      // Use the ruler's actual position (top-left corner)
      const rulerX = scale.x;
      const rulerY = scale.y + (scale.height || 40) / 2; // Center line of ruler
      const rotation = ((scale.rotation || 0) * Math.PI) / 180;

      if (rotation === 0) {
        // Simple case: no rotation
        const distance = Math.abs(y - rulerY);
        const withinX = x >= rulerX && x <= rulerX + (scale.width || 960);
        return distance <= threshold && withinX;
      } else {
        // Handle rotation
        const rulerCenterX = rulerX + (scale.width || 960) / 2;
        const rulerCenterY = rulerY;

        // Rotate the point relative to ruler center
        const dx = x - rulerCenterX;
        const dy = y - rulerCenterY;
        const rotatedX = dx * Math.cos(-rotation) - dy * Math.sin(-rotation);
        const rotatedY = dx * Math.sin(-rotation) + dy * Math.cos(-rotation);

        // Check if within bounds and threshold
        const withinLength = Math.abs(rotatedX) <= (scale.width || 960) / 2;
        const withinThreshold = Math.abs(rotatedY) <= threshold;

        return withinLength && withinThreshold;
      }
    });
  };

  // Helper function to check if a point is near any protractor and get the angle
  const getProtractorAngle = (x: number, y: number) => {
    console.log('Checking protractor angle for point:', x, y);
    console.log(
      'Available scales:',
      scales.filter((s) => s.scaleType === 'protractor'),
    );

    for (const scale of scales) {
      if (scale.scaleType !== 'protractor') continue;

      const width = scale.width || 400;
      const height = scale.height || 200;

      // Check if click is within the protractor's bounding box first
      const isInBounds =
        x >= scale.x &&
        x <= scale.x + width &&
        y >= scale.y &&
        y <= scale.y + height;

      console.log('Bounding box check:', {
        scaleX: scale.x,
        scaleY: scale.y,
        width,
        height,
        clickX: x,
        clickY: y,
        isInBounds,
      });

      if (isInBounds) {
        // Calculate relative position within the protractor
        const relativeX = x - scale.x;
        const relativeY = y - scale.y;

        // Protractor center within its own coordinate system
        const cx = width / 2;
        const cy = height; // Bottom center

        // Distance from center
        const dx = relativeX - cx;
        const dy = relativeY - cy;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Check if in the semicircle area (upper half)
        const isInUpperHalf = dy <= 0;
        const radius = Math.min(width, height * 1.8);
        const isNearProtractor = distance <= radius && distance >= radius * 0.7; // Between inner and outer radius

        console.log('Protractor area check:', {
          relativeX,
          relativeY,
          cx,
          cy,
          distance,
          radius,
          isInUpperHalf,
          isNearProtractor,
        });

        if (isNearProtractor && isInUpperHalf) {
          // Calculate angle from the baseline (0° is right, 180° is left)
          let angle = (Math.atan2(-dy, dx) * 180) / Math.PI;
          if (angle < 0) angle += 360;
          if (angle > 180) angle = 180 - (angle - 180); // Mirror for protractor

          console.log('Angle detected:', angle);
          return {
            angle: Math.round(angle),
            protractor: scale,
            centerX: scale.x + cx,
            centerY: scale.y + cy,
          };
        }
      }
    }
    console.log('No protractor angle detected');
    return null;
  };

  // Helper function to snap point to nearest ruler (accounting for rotation)
  const snapToRuler = (x: number, y: number) => {
    const threshold = 1200;
    for (const scale of scales) {
      if (scale.scaleType !== 'ruler') continue;

      const rulerCenterX = scale.x + (scale.width || 960) / 2;
      const rulerCenterY = scale.y + (scale.height || 40) / 2;
      const rotation = ((scale.rotation || 0) * Math.PI) / 180;

      // Rotate the point relative to ruler center to check proximity
      const dx = x - rulerCenterX;
      const dy = y - rulerCenterY;
      const rotatedX = dx * Math.cos(-rotation) - dy * Math.sin(-rotation);
      const rotatedY = dx * Math.sin(-rotation) + dy * Math.cos(-rotation);

      // Check if within ruler bounds and threshold distance
      const withinLength = Math.abs(rotatedX) <= (scale.width || 960) / 2;
      const withinThreshold = Math.abs(rotatedY) <= threshold;

      if (withinLength && withinThreshold) {
        // Project the point onto the ruler's center line (set rotatedY to 0)
        // Then rotate back to world coordinates
        const projectedX =
          rotatedX * Math.cos(rotation) - 0 * Math.sin(rotation) + rulerCenterX;
        const projectedY =
          rotatedX * Math.sin(rotation) + 0 * Math.cos(rotation) + rulerCenterY;

        return { x: projectedX, y: projectedY, ruler: scale };
      }
    }
    return { x, y, ruler: null };
  };

  // Unified pointer handler for mouse and touch
  const handlePointerStart = (e: any, isTouch: boolean = false) => {
    const stage = e.target.getStage();
    if (!stage) return;

    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Check if we're clicking on a protractor degree
    const protractorResult = getProtractorAngle(pos.x, pos.y);
    console.log(
      'Protractor click check:',
      pos.x,
      pos.y,
      'Result:',
      protractorResult,
    );
    if (protractorResult) {
      isDrawingRef.current = true;
      isTouchDrawingRef.current = isTouch;
      const { angle, protractor, centerX, centerY } = protractorResult;

      // Calculate base line and angled line endpoints
      const lineLength = 100; // Length of the angle lines
      const rotation = ((protractor.rotation || 0) * Math.PI) / 180;

      // Base line (horizontal from center)
      const baseEndX = centerX + lineLength * Math.cos(rotation);
      const baseEndY = centerY + lineLength * Math.sin(rotation);

      // Angled line based on clicked degree
      const angleRad = (angle * Math.PI) / 180 + rotation;
      const angleEndX = centerX + lineLength * Math.cos(angleRad);
      const angleEndY = centerY - lineLength * Math.sin(angleRad);

      currentLineRef.current = {
        isProtractorAngle: true,
        centerX,
        centerY,
        angle,
        baseEndX,
        baseEndY,
        angleEndX,
        angleEndY,
        protractor,
      };

      // Draw the base line first
      const baseLineEvent = {
        ...e,
        target: {
          ...e.target,
          getStage: () => ({
            ...stage,
            getPointerPosition: () => ({ x: centerX, y: centerY }),
          }),
        },
      };
      if (isTouch && onTouchStart) {
        onTouchStart(baseLineEvent);
      } else {
        onMouseDown(baseLineEvent);
      }
      return;
    }

    // Check if we're drawing near a ruler
    if (isNearRuler(pos.x, pos.y)) {
      isDrawingRef.current = true;
      isTouchDrawingRef.current = isTouch;
      const snapResult = snapToRuler(pos.x, pos.y);
      currentLineRef.current = {
        startX: pos.x, // Use actual click position
        startY: pos.y, // Use actual click position
        ruler: snapResult.ruler,
        isRulerLine: true,
      };

      if (isTouch && onTouchStart) {
        onTouchStart(e);
      } else {
        onMouseDown(e);
      }
      return;
    }

    // Store start position for manual straight line drawing
    isDrawingRef.current = true;
    isTouchDrawingRef.current = isTouch;
    currentLineRef.current = {
      startX: pos.x,
      startY: pos.y,
    };

    if (isTouch && onTouchStart) {
      onTouchStart(e);
    } else {
      onMouseDown(e);
    }
  };

  const handlePointerMove = (e: any, isTouch: boolean = false) => {
    if (
      isDrawingRef.current &&
      currentLineRef.current?.isProtractorAngle &&
      currentLineRef.current
    ) {
      // For protractor angles, we draw to the base line endpoint
      const customEvent = {
        ...e,
        target: {
          ...e.target,
          getStage: () => ({
            ...e.target.getStage(),
            getPointerPosition: () => ({
              x: currentLineRef.current?.baseEndX || 0,
              y: currentLineRef.current?.baseEndY || 0,
            }),
          }),
        },
      };
      if (isTouch && onTouchMove) {
        onTouchMove(customEvent);
      } else {
        onMouseMove(customEvent);
      }
      return;
    }

    if (
      isDrawingRef.current &&
      currentLineRef.current?.isRulerLine &&
      currentLineRef.current?.ruler
    ) {
      const stage = e.target.getStage();
      if (!stage) return;
      
      const pos = stage.getPointerPosition();
      if (!pos) return;

      const ruler = currentLineRef.current.ruler;
      const rotation = ((ruler.rotation || 0) * Math.PI) / 180;

      // Calculate ruler direction vector
      const rulerDirX = Math.cos(rotation);
      const rulerDirY = Math.sin(rotation);

      // Vector from start point to current mouse position
      const startX = currentLineRef.current.startX;
      const startY = currentLineRef.current.startY;
      const deltaX = pos.x - startX;
      const deltaY = pos.y - startY;

      // Project the delta onto the ruler direction
      const projectionLength = deltaX * rulerDirX + deltaY * rulerDirY;

      // Calculate end point along ruler direction from start point
      const endX = startX + projectionLength * rulerDirX;
      const endY = startY + projectionLength * rulerDirY;

      const straightLinePos = { x: endX, y: endY };

      // Create a custom event with straight line position
      const customEvent = {
        ...e,
        target: {
          ...e.target,
          getStage: () => ({
            ...stage,
            getPointerPosition: () => straightLinePos,
          }),
        },
      };
      if (isTouch && onTouchMove) {
        onTouchMove(customEvent);
      } else {
        onMouseMove(customEvent);
      }
      return;
    }

    // Check if Shift key is held for manual straight line drawing
    if (
      isDrawingRef.current &&
      e.evt?.shiftKey &&
      currentLineRef.current?.startX !== undefined
    ) {
      const stage = e.target.getStage();
      if (!stage) return;
      
      const pos = stage.getPointerPosition();
      if (!pos) return;

      const startX = currentLineRef.current.startX;
      const startY = currentLineRef.current.startY;
      const deltaX = pos.x - startX;
      const deltaY = pos.y - startY;

      // Determine if line should be horizontal, vertical, or diagonal
      const absDeltaX = Math.abs(deltaX);
      const absDeltaY = Math.abs(deltaY);

      let straightLinePos;
      if (absDeltaX > absDeltaY * 2) {
        // Horizontal line
        straightLinePos = { x: pos.x, y: startY };
      } else if (absDeltaY > absDeltaX * 2) {
        // Vertical line
        straightLinePos = { x: startX, y: pos.y };
      } else {
        // 45-degree diagonal line
        const distance = Math.max(absDeltaX, absDeltaY);
        straightLinePos = {
          x: startX + (deltaX > 0 ? distance : -distance),
          y: startY + (deltaY > 0 ? distance : -distance),
        };
      }

      const customEvent = {
        ...e,
        target: {
          ...e.target,
          getStage: () => ({
            ...stage,
            getPointerPosition: () => straightLinePos,
          }),
        },
      };
      if (isTouch && onTouchMove) {
        onTouchMove(customEvent);
      } else {
        onMouseMove(customEvent);
      }
      return;
    }

    if (isTouch && onTouchMove) {
      onTouchMove(e);
    } else {
      onMouseMove(e);
    }
  };

  const handlePointerEnd = (e: any, isTouch: boolean = false) => {
    if (
      isDrawingRef.current &&
      currentLineRef.current?.isProtractorAngle &&
      currentLineRef.current
    ) {
      const currentLine = currentLineRef.current;

      // Complete the base line first
      const baseLineEvent = {
        ...e,
        target: {
          ...e.target,
          getStage: () => ({
            ...e.target.getStage(),
            getPointerPosition: () => ({
              x: currentLine.baseEndX,
              y: currentLine.baseEndY,
            }),
          }),
        },
      };
      if (isTouch && onTouchEnd) {
        // For touch, we need to handle this differently since onTouchEnd doesn't take event
        onMouseUp(baseLineEvent);
      } else {
        onMouseUp(baseLineEvent);
      }

      // Now draw the angled line
      setTimeout(() => {
        const angleStartEvent = {
          ...e,
          target: {
            ...e.target,
            getStage: () => ({
              ...e.target.getStage(),
              getPointerPosition: () => ({
                x: currentLine.centerX,
                y: currentLine.centerY,
              }),
            }),
          },
        };
        if (isTouch && onTouchStart) {
          onTouchStart(angleStartEvent);
        } else {
          onMouseDown(angleStartEvent);
        }

        setTimeout(() => {
          const angleEndEvent = {
            ...e,
            target: {
              ...e.target,
              getStage: () => ({
                ...e.target.getStage(),
                getPointerPosition: () => ({
                  x: currentLine.angleEndX,
                  y: currentLine.angleEndY,
                }),
              }),
            },
          };
          if (isTouch && onTouchEnd) {
            onMouseUp(angleEndEvent);
          } else {
            onMouseUp(angleEndEvent);
          }

          // Add angle text annotation
          setTimeout(() => {
            const textX = currentLine.centerX + 30;
            const textY = currentLine.centerY - 20;
            const angleText = `${currentLine.angle}°`;

            // Create text shape and add to shapes
            const newTextShape: ShapeObject = {
              id: `angle-${Date.now()}`,
              type: 'text',
              x: textX,
              y: textY,
              text: angleText,
              fontSize: 16,
              color: '#ff0000',
              fontStyle: 'bold',
            } as unknown as ShapeObject;

            setShapes([...shapes, newTextShape]);
          }, 50);
        }, 50);
      }, 50);

      isDrawingRef.current = false;
      isTouchDrawingRef.current = false;
      currentLineRef.current = null;
      return;
    }

    if (
      isDrawingRef.current &&
      currentLineRef.current?.isRulerLine &&
      currentLineRef.current?.ruler
    ) {
      const stage = e.target.getStage();
      if (stage) {
        const pos = stage.getPointerPosition();
        if (pos) {
          const ruler = currentLineRef.current.ruler;
          const rotation = ((ruler.rotation || 0) * Math.PI) / 180;

          // Calculate ruler direction vector
          const rulerDirX = Math.cos(rotation);
          const rulerDirY = Math.sin(rotation);

          // Vector from start point to current mouse position
          const startX = currentLineRef.current.startX;
          const startY = currentLineRef.current.startY;
          const deltaX = pos.x - startX;
          const deltaY = pos.y - startY;

          // Project the delta onto the ruler direction
          const projectionLength = deltaX * rulerDirX + deltaY * rulerDirY;

          // Calculate final end point along ruler direction from start point
          const endX = startX + projectionLength * rulerDirX;
          const endY = startY + projectionLength * rulerDirY;

          const straightLinePos = {
            x: endX,
            y: endY,
          };

          const customEvent = {
            ...e,
            target: {
              ...e.target,
              getStage: () => ({
                ...stage,
                getPointerPosition: () => straightLinePos,
              }),
            },
          };
          if (isTouch && onTouchEnd) {
            onMouseUp(customEvent);
          } else {
            onMouseUp(customEvent);
          }
        } else {
          if (isTouch && onTouchEnd) {
            onTouchEnd();
          } else {
            onMouseUp(e);
          }
        }
      } else {
        if (isTouch && onTouchEnd) {
          onTouchEnd();
        } else {
          onMouseUp(e);
        }
      }
    } else {
      if (isTouch && onTouchEnd) {
        onTouchEnd();
      } else {
        onMouseUp(e);
      }
    }

    isDrawingRef.current = false;
    isTouchDrawingRef.current = false;
    currentLineRef.current = null;
  };

  // Debug: log scales
  console.log('Rendering scales:', scales);

  return (
    <Stage
      width={window.innerWidth}
      height={window.innerHeight}
      onTouchStart={(e: Konva.KonvaEventObject<TouchEvent>) => {
        e.evt.preventDefault(); // Prevent default touch behavior
        handlePointerStart(e, true);
      }}
      onTouchMove={(e: Konva.KonvaEventObject<TouchEvent>) => {
        e.evt.preventDefault(); // Prevent default touch behavior
        handlePointerMove(e, true);
      }}
      onTouchEnd={(e: Konva.KonvaEventObject<TouchEvent>) => {
        e.evt.preventDefault(); // Prevent default touch behavior
        handlePointerEnd(e, true);
      }}
      onMouseDown={(e: Konva.KonvaEventObject<MouseEvent>) => {
        handlePointerStart(e, false);
      }}
      onMousemove={(e: Konva.KonvaEventObject<MouseEvent>) => {
        handlePointerMove(e, false);
      }}
      onMouseup={(e: Konva.KonvaEventObject<MouseEvent>) => {
        handlePointerEnd(e, false);
      }}
      onWheel={onWheel}
      scaleX={scale}
      scaleY={scale}
      x={position.x}
      y={position.y}
      ref={stageRef}
    >
      <Layer ref={layerRef}>
        {/* Background handled outside the canvas */}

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
          />
        ))}

        {arrows.map((arrow) => (
          <Arrow
            key={arrow.id}
            points={arrow.points}
            stroke={arrow.color}
            strokeWidth={arrow.strokeWidth}
            fill={arrow.color}
            lineCap="round"
            lineJoin="round"
          />
        ))}

        {shapes.map((shape, idx) => {
          const isSelected = shape.id === selectedShapeId;
          const commonProps = {
            key: shape.id,
            stroke: shape.color,
            strokeWidth: shape.strokeWidth,
            fill: "transparent",
            draggable: true,
            rotation: shape.rotation,
            onClick: () => setSelectedShapeId(shape.id),
            onTap: () => setSelectedShapeId(shape.id), // Touch support
            shadowForSelected: isSelected,
            shadowColor: isSelected ? '#2563eb' : undefined,
            shadowBlur: isSelected ? 10 : 0,
            onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
              const newShapes = [...shapes];
              let updatedShape = { ...shape };
              
              // Handle different shape types' coordinate systems
              if (['circle', 'star', 'hexagon', 'pentagon', 'semicircle', 'round_rectangle', 'sphere', 'prism'].includes(shape.type)) {
                updatedShape = {
                  ...shape,
                  x: e.target.x() - Math.abs(shape.width) / 2,
                  y: e.target.y() - Math.abs(shape.height) / 2,
                };
              } else if (['triangle', 'trapezium', 'parallelogram', 'cone'].includes(shape.type)) {
                const dx = e.target.x() - shape.x;
                const dy = e.target.y() - shape.y;
                updatedShape = {
                  ...shape,
                  x: shape.x + dx,
                  y: shape.y + dy,
                };
              } else {
                updatedShape = {
                  ...shape,
                  x: e.target.x(),
                  y: e.target.y(),
                };
              }
              
              newShapes[idx] = updatedShape;
              setShapes(newShapes);
            },
          };

          if (shape.type === 'rectangle') {
            return (
              <Rect
                {...commonProps}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
              />
            );
          } else if (shape.type === 'circle') {
            return (
              <Circle
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                radius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2}
              />
            );
          } else if (shape.type === 'triangle') {
            const x1 = shape.x + shape.width / 2;
            const y1 = shape.y;
            const x2 = shape.x;
            const y2 = shape.y + shape.height;
            const x3 = shape.x + shape.width;
            const y3 = shape.y + shape.height;
            return (
              <Line
                {...commonProps}
                points={[x1, y1, x2, y2, x3, y3]}
                closed={true}
              />
            );
          } else if (shape.type === 'star') {
            return (
              <Star
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                numPoints={5}
                innerRadius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 3}
                outerRadius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2}
              />
            );
          } else if (shape.type === 'hexagon') {
            return (
              <RegularPolygon
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                sides={6}
                radius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2}
              />
            );
          } else if (shape.type === 'pentagon') {
            return (
              <RegularPolygon
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                sides={5}
                radius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2}
              />
            );
          } else if (shape.type === 'trapezium') {
            const x1 = shape.x + shape.width * 0.2;
            const y1 = shape.y;
            const x2 = shape.x + shape.width * 0.8;
            const y2 = shape.y;
            const x3 = shape.x + shape.width;
            const y3 = shape.y + shape.height;
            const x4 = shape.x;
            const y4 = shape.y + shape.height;
            return (
              <Line
                {...commonProps}
                points={[x1, y1, x2, y2, x3, y3, x4, y4]}
                closed={true}
              />
            );
          } else if (shape.type === 'semicircle') {
            return (
              <Arc
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                innerRadius={0}
                outerRadius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2}
                angle={180}
              />
            );
          } else if (shape.type === 'round_rectangle') {
            return (
              <Rect
                {...commonProps}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                cornerRadius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 5}
              />
            );
          } else if (shape.type === 'parallelogram') {
            const x1 = shape.x + shape.width * 0.25;
            const y1 = shape.y;
            const x2 = shape.x + shape.width;
            const y2 = shape.y;
            const x3 = shape.x + shape.width * 0.75;
            const y3 = shape.y + shape.height;
            const x4 = shape.x;
            const y4 = shape.y + shape.height;
            return (
              <Line
                {...commonProps}
                points={[x1, y1, x2, y2, x3, y3, x4, y4]}
                closed={true}
              />
            );
          } else if (shape.type === 'cylinder') {
            return (
              <Group {...commonProps}>
                <Ellipse
                  x={shape.x + shape.width / 2}
                  y={shape.y + shape.height / 2}
                  radiusX={Math.abs(shape.width) / 2}
                  radiusY={Math.abs(shape.height) / 2}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                  fill="transparent"
                />
                <Line
                  points={[
                    shape.x,
                    shape.y + Math.abs(shape.height) / 4,
                    shape.x + Math.abs(shape.width),
                    shape.y + Math.abs(shape.height) / 4,
                  ]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
                <Line
                  points={[
                    shape.x,
                    shape.y + Math.abs(shape.height) * 0.75,
                    shape.x + Math.abs(shape.width),
                    shape.y + Math.abs(shape.height) * 0.75,
                  ]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
              </Group>
            );
          } else if (shape.type === 'cube') {
            const offset = Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 4;
            return (
              <Group {...commonProps}>
                <Rect
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                  fill="transparent"
                />
                <Rect
                  x={shape.x + offset}
                  y={shape.y - offset}
                  width={shape.width}
                  height={shape.height}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                  fill="transparent"
                />
                <Line
                  points={[shape.x, shape.y, shape.x + offset, shape.y - offset]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
                <Line
                  points={[shape.x + shape.width, shape.y, shape.x + shape.width + offset, shape.y - offset]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
                <Line
                  points={[shape.x, shape.y + shape.height, shape.x + offset, shape.y + shape.height - offset]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
                <Line
                  points={[shape.x + shape.width, shape.y + shape.height, shape.x + shape.width + offset, shape.y + shape.height - offset]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
              </Group>
            );
          } else if (shape.type === 'cone') {
            const baseY = shape.y + Math.abs(shape.height);
            return (
              <Group {...commonProps}>
                <Line
                  points={[
                    shape.x + shape.width / 2,
                    shape.y,
                    shape.x,
                    baseY,
                    shape.x + shape.width,
                    baseY,
                  ]}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                  closed={true}
                  fill="transparent"
                />
                <Ellipse
                  x={shape.x + shape.width / 2}
                  y={baseY}
                  radiusX={Math.abs(shape.width) / 2}
                  radiusY={Math.abs(shape.height) / 8}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                  fill="transparent"
                />
              </Group>
            );
          } else if (shape.type === 'sphere') {
            return (
              <Ellipse
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                radiusX={Math.abs(shape.width) / 2}
                radiusY={Math.abs(shape.height) / 2}
              />
            );
          } else if (shape.type === 'prism') {
            return (
              <RegularPolygon
                {...commonProps}
                x={shape.x + shape.width / 2}
                y={shape.y + shape.height / 2}
                sides={6}
                radius={Math.min(Math.abs(shape.width), Math.abs(shape.height)) / 2}
              />
            );
          }
          return null;
        })}

        {/* Render scales (draggable groups) */}
        {selectedScaleId && <GeometryBox scaleId={selectedScaleId} />}

        

        {texts.map((textObj) => {
          const padding = textObj.highlightPadding ?? 6;
          const fontFamily = textObj.fontFamily ?? "Arial, sans-serif";
          const fontSize = textObj.fontSize ?? 16;
          const textWidth = textObj.width ?? textObj.text.length * fontSize * 0.6;
          const textHeight = textObj.height ?? fontSize * 1.2;

          // Measure character positions for partial highlighting
          const charPositions = measureCharacterPositions(
            textObj.text,
            fontSize,
            fontFamily
          );

          // Get highlight ranges (support both old highlightColor and new highlightRanges)
          const highlightRanges: TextHighlightRange[] = [];
          if (textObj.highlightRanges) {
            highlightRanges.push(...textObj.highlightRanges);
          } else if (textObj.highlightColor) {
            // Convert old full-text highlight to range
            highlightRanges.push({
              start: 0,
              end: textObj.text.length,
              color: textObj.highlightColor,
            });
          }

          // Add current selection as a temporary highlight
          const isSelecting = textSelectionState && textSelectionState.textId === textObj.id;
          if (isSelecting) {
            const start = Math.min(textSelectionState.startIndex, textSelectionState.endIndex);
            const end = Math.max(textSelectionState.startIndex, textSelectionState.endIndex);
            if (start !== end) {
              highlightRanges.push({
                start,
                end,
                color: "rgba(255, 255, 0, 0.3)", // Temporary selection color
              });
            }
          }

          return (
            <Group
              key={textObj.id}
              x={textObj.x}
              y={textObj.y}
              draggable
              onDragEnd={(e) => {
                const newX = e.target.x();
                const newY = e.target.y();
                if (setTexts) {
                  setTexts((prev) => {
                    const index = prev.findIndex((item) => item.id === textObj.id);
                    if (index === -1) {
                      return prev;
                    }
                    const updated = [...prev];
                    updated[index] = {
                      ...updated[index],
                      x: newX,
                      y: newY,
                    };
                    return updated;
                  });
                  saveToHistory();
                }
              }}
            >
              {/* Render partial highlights */}
              {highlightRanges.map((range, idx) => {
                const startX = charPositions[range.start] || 0;
                const endX = charPositions[range.end] || charPositions[charPositions.length - 1] || 0;
                const highlightWidth = endX - startX;

                if (highlightWidth <= 0) return null;

                return (
                  <Rect
                    key={`highlight-${idx}`}
                    x={startX - padding}
                    y={-padding}
                    width={highlightWidth + padding * 2}
                    height={textHeight + padding * 2}
                    fill={range.color}
                    cornerRadius={4}
                  />
                );
              })}
              <Text
                x={0}
                y={0}
                text={textObj.text}
                fontSize={fontSize}
                fill={textObj.color}
                fontFamily={fontFamily}
                onDblClick={() => onTextDblClick(textObj.id)}
                onDblTap={() => onTextDblClick(textObj.id)} // Touch support for double tap
              />
            </Group>
          );
        })}

        {images.map((imageObj, idx) => (
          <KonvaImage
            key={imageObj.id}
            x={imageObj.x}
            y={imageObj.y}
            width={imageObj.width}
            height={imageObj.height}
            image={loadedImages[idx]}
            draggable
            onDragEnd={(e: Konva.KonvaEventObject<DragEvent>) => {
              const newImages = [...images];
              newImages[idx] = {
                ...imageObj,
                x: e.target.x(),
                y: e.target.y(),
              };
              setImages(newImages);
            }}
          />
        ))}
      </Layer>
    </Stage>
  );
};

export default WhiteboardCanvas;