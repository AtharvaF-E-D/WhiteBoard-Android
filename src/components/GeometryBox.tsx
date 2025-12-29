import Konva from "konva";
import React, { useState, useRef, useCallback, useEffect } from "react";
import { Circle, Group, Label, Line, Path, Rect, Tag, Text } from "react-konva";

interface ScalesModalProps {
  scaleId: string | null;
}

interface BoardMarking {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  x3?: number;
  y3?: number;
  color: string;
  length: number;
  type?: "line" | "angle" | "circle";
  rotation?: number;
}

const GeometryBox: React.FC<ScalesModalProps> = ({ scaleId }) => {
  const [selectedScale] = useState<string | null>(scaleId);
  const [position, setPosition] = useState({ x: 150, y: 150 });
  const [angle, setAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [compassArmAngle, setCompassArmAngle] = useState(0);
  const [compassRadius] = useState(80);
  
  // Markings state
  const [compassMarkings, setCompassMarkings] = useState<{ [key: number]: string[] }>({});
  const [protractorMarkings, setProtractorMarkings] = useState<{ [key: number]: string[] }>({});
  const [rulerMarkings, setRulerMarkings] = useState<{ [key: number]: string[] }>({});
  const [setSquare45Markings, setSetSquare45Markings] = useState<{ [key: number]: string[] }>({});
  const [setSquare60Markings, setSetSquare60Markings] = useState<{ [key: number]: string[] }>({});
  
  // Board markings
  const [boardMarkings, setBoardMarkings] = useState<BoardMarking[]>([]);

  // Timeout refs
  const compassClickTimeoutsRef = useRef<{ [key: number]: NodeJS.Timeout }>({});
  const protractorClickTimeoutsRef = useRef<{ [key: number]: NodeJS.Timeout }>({});
  const rulerClickTimeoutsRef = useRef<{ [key: number]: NodeJS.Timeout }>({});
  const setSquare45ClickTimeoutsRef = useRef<{ [key: number]: NodeJS.Timeout }>({});
  const setSquare60ClickTimeoutsRef = useRef<{ [key: number]: NodeJS.Timeout }>({});

  const dragStartRef = useRef({ x: 0, y: 0 });
  const rotateStartRef = useRef({ angle: 0, x: 0, y: 0 });
  const groupRef = useRef<Konva.Group>(null);
  const stageRef = useRef<Konva.Stage>(null);

  // Add global event listeners for rotation
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isRotating) return;
      handleRotateMove({
        target: { getStage: () => Konva.stages[0] },
        evt: e
      } as Konva.KonvaEventObject<MouseEvent>);
    };

    const handleMouseUp = () => {
      if (isRotating) {
        handleRotateEnd();
      }
    };

    if (isRotating) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isRotating]);

  // Helper function to get markings and timeouts based on tool
  const getToolData = (tool: string) => {
    switch (tool) {
      case "ruler":
        return {
          markings: rulerMarkings,
          setMarkings: setRulerMarkings,
          timeouts: rulerClickTimeoutsRef.current,
        };
      case "protractor":
        return {
          markings: protractorMarkings,
          setMarkings: setProtractorMarkings,
          timeouts: protractorClickTimeoutsRef.current,
        };
      case "compass":
        return {
          markings: compassMarkings,
          setMarkings: setCompassMarkings,
          timeouts: compassClickTimeoutsRef.current,
        };
      case "45 Set square":
        return {
          markings: setSquare45Markings,
          setMarkings: setSetSquare45Markings,
          timeouts: setSquare45ClickTimeoutsRef.current,
        };
      case "60 Set square":
        return {
          markings: setSquare60Markings,
          setMarkings: setSetSquare60Markings,
          timeouts: setSquare60ClickTimeoutsRef.current,
        };
      default:
        return {
          markings: {},
          setMarkings: () => {},
          timeouts: {},
        };
    }
  };

  // FIXED: Proper coordinate transformation for all tools
  const addMarkingToBoard = useCallback((
    degree: number,
    markingId: string,
    tool: "protractor" | "compass" | "ruler" | "45 Set square" | "60 Set square",
    length?: number
  ) => {
    let newMarking: BoardMarking;

    if (tool === "ruler") {
      if (length === undefined) return;
      
      const rulerWidth = 400;
      const cmWidth = 20;
      const angleRad = (angle * Math.PI) / 180;
      const cos = Math.cos(angleRad);
      const sin = Math.sin(angleRad);

      // Start from the left edge of ruler
      const startX = position.x;
      const startY = position.y + 30; // Middle of ruler height
      const endX = startX + length * cmWidth * cos;
      const endY = startY + length * cmWidth * sin;

      newMarking = {
        id: markingId,
        x1: startX,
        y1: startY,
        x2: endX,
        y2: endY,
        color: "#0066ff",
        length: length,
        type: "line",
      };
    } else if (tool === "protractor") {
      const radius = 100;
      const worldCenterX = position.x;
      const worldCenterY = position.y;

      // For protractor, create angle lines
      const baseAngleRad = (angle * Math.PI) / 180;
      const targetAngleRad = ((angle + degree) * Math.PI) / 180;
      const lineLength = 150;

      const baseEndX = worldCenterX + Math.cos(baseAngleRad) * lineLength;
      const baseEndY = worldCenterY + Math.sin(baseAngleRad) * lineLength;
      const targetEndX = worldCenterX + Math.cos(targetAngleRad) * lineLength;
      const targetEndY = worldCenterY + Math.sin(targetAngleRad) * lineLength;

      newMarking = {
        id: markingId,
        x1: worldCenterX,
        y1: worldCenterY,
        x2: targetEndX,
        y2: targetEndY,
        color: "#ff0000",
        length: degree,
        type: "angle",
        rotation: angle,
      };
    } else if (tool === "compass") {
      const worldCenterX = position.x + 80;
      const worldCenterY = position.y + 80;
      const radiusInPixels = degree;

      newMarking = {
        id: markingId,
        x1: worldCenterX,
        y1: worldCenterY,
        x2: radiusInPixels,
        y2: 0,
        color: "#0066ff",
        length: degree,
        type: "circle",
      };
    } else {
      // Set squares - create lines along the edges
      const size = 200;
      const worldCenterX = position.x;
      const worldCenterY = position.y;
      const lineLength = length || 100;
      const angleValue = tool === "45 Set square" ? 45 : 60;
      
      const angleRad = (angle * Math.PI) / 180;
      const toolAngleRad = (angleValue * Math.PI) / 180;
      
      const endX = worldCenterX + Math.cos(angleRad + toolAngleRad) * lineLength;
      const endY = worldCenterY + Math.sin(angleRad + toolAngleRad) * lineLength;

      newMarking = {
        id: markingId,
        x1: worldCenterX,
        y1: worldCenterY,
        x2: endX,
        y2: endY,
        color: tool === "45 Set square" ? "#ff9900" : "#9900ff",
        length: angleValue,
        type: "line",
        rotation: angle,
      };
    }

    setBoardMarkings((prev) => [...prev.filter((m) => m.id !== markingId), newMarking]);
  }, [angle, position.x, position.y]);

  const handleNumberClick = useCallback((
    value: number,
    tool: "ruler" | "protractor" | "compass" | "45 Set square" | "60 Set square"
  ) => {
    const { timeouts, setMarkings } = getToolData(tool);

    // Clear existing timeout
    if (timeouts[value]) {
      clearTimeout(timeouts[value]);
    }

    // Set new timeout
    const timeout = setTimeout(() => {
      const markingId = `${tool}-${Date.now()}-${value}`;
      addMarkingToBoard(value, markingId, tool, tool === "ruler" ? value : undefined);
      
      setMarkings((prev: { [key: number]: string[] }) => ({
        ...prev,
        [value]: [...(prev[value] || []), markingId],
      }));

      // Clean up timeout
      delete timeouts[value];
    }, 250);

    // Store timeout reference
    timeouts[value] = timeout;
  }, [addMarkingToBoard]);

  const handleNumberDoubleClick = useCallback((
    value: number,
    tool: "ruler" | "protractor" | "compass" | "45 Set square" | "60 Set square"
  ) => {
    const { timeouts, markings, setMarkings } = getToolData(tool);

    // Clear timeout
    if (timeouts[value]) {
      clearTimeout(timeouts[value]);
      delete timeouts[value];
    }

    // Remove marking
    const toolMarkings = markings[value];
    if (toolMarkings?.length > 0) {
      const lastMarkingId = toolMarkings[toolMarkings.length - 1];
      setBoardMarkings((prev) => prev.filter((m) => m.id !== lastMarkingId));
      setMarkings((prev: { [key: number]: string[] }) => {
        const newMarkings = { ...prev };
        if (toolMarkings.length === 1) {
          delete newMarkings[value];
        } else {
          newMarkings[value] = toolMarkings.slice(0, -1);
        }
        return newMarkings;
      });
    }
  }, []);

  // Improved event handlers
  const handleDragStart = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    setIsDragging(true);
  }, []);

  const handleDragEnd = useCallback((e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    setPosition({ x: node.x(), y: node.y() });
    setIsDragging(false);
  }, []);

  const handleRotateStart = useCallback((e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    e.cancelBubble = true;
    setIsRotating(true);
    
    const stage = e.target.getStage();
    if (!stage) return;

    const pos = stage.getPointerPosition();
    if (!pos) return;

    rotateStartRef.current = {
      angle: selectedScale === "compass" ? compassArmAngle : angle,
      x: pos.x,
      y: pos.y
    };
  }, [selectedScale, compassArmAngle, angle]);

  const handleRotateMove = useCallback((e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isRotating) return;

    const stage = e.target.getStage();
    if (!stage) return;

    const pos = stage.getPointerPosition();
    if (!pos) return;

    // Calculate center based on tool type
    let centerX = position.x;
    let centerY = position.y;

    if (selectedScale === "compass") {
      centerX = position.x + 80;
      centerY = position.y + 80;
    } else if (selectedScale === "ruler") {
      centerX = position.x + 200;
      centerY = position.y + 30;
    } else if (selectedScale === "protractor") {
      centerX = position.x;
      centerY = position.y;
    } else {
      // Set squares
      centerX = position.x + 100;
      centerY = position.y + 100;
    }

    const startAngle = Math.atan2(
      rotateStartRef.current.y - centerY,
      rotateStartRef.current.x - centerX
    );
    
    const currentAngle = Math.atan2(
      pos.y - centerY,
      pos.x - centerX
    );

    const angleDiff = (currentAngle - startAngle) * 180 / Math.PI;

    if (selectedScale === "compass") {
      setCompassArmAngle(rotateStartRef.current.angle + angleDiff);
    } else {
      setAngle(rotateStartRef.current.angle + angleDiff);
    }
  }, [isRotating, position, selectedScale]);

  const handleRotateEnd = useCallback(() => {
    setIsRotating(false);
  }, []);

  // Add rotation handle to the main group for all tools
  const renderRotationHandle = (x: number, y: number) => (
    <Circle
      x={x}
      y={y}
      radius={10}
      fill="#ff4444"
      stroke="#000"
      strokeWidth={1}
      onMouseDown={handleRotateStart}
      onTouchStart={handleRotateStart}
    />
  );

  const renderRuler = () => {
    const rulerWidth = 400;
    const rulerHeight = 60;
    const cmWidth = 20;
    const mmWidth = cmWidth / 10;

    return (
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={angle}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Ruler body */}
        <Rect
          width={rulerWidth}
          height={rulerHeight}
          fill="#f8f8c0"
          stroke="#333"
          strokeWidth={2}
          cornerRadius={8}
          shadowColor="black"
          shadowBlur={5}
          shadowOpacity={0.3}
        />
        
        {/* Main centimeter scale */}
        <Group>
          {/* Centimeter marks */}
          {[...Array(21)].map((_, i) => (
            <Group key={`cm-${i}`}>
              <Line
                points={[i * cmWidth, 0, i * cmWidth, 25]}
                stroke="#000"
                strokeWidth={i % 5 === 0 ? 2 : 1}
              />
              {i % 5 === 0 && (
                <Text
                  x={i * cmWidth - 6}
                  y={30}
                  text={String(i)}
                  fontSize={12}
                  fill="#000"
                  fontStyle="bold"
                />
              )}
            </Group>
          ))}
          
          {/* Millimeter marks */}
          {[...Array(200)].map((_, i) => (
            <Line
              key={`mm-${i}`}
              points={[i * mmWidth, 0, i * mmWidth, i % 10 === 0 ? 25 : 15]}
              stroke="#666"
              strokeWidth={0.5}
            />
          ))}
        </Group>

        {/* Interactive number labels */}
        <Group>
          {[...Array(21)].map((_, i) => (
            <Label
              key={`label-${i}`}
              x={i * cmWidth}
              y={45}
              onClick={(e) => {
                e.cancelBubble = true;
                handleNumberClick(i, "ruler");
              }}
              onDblClick={(e) => {
                e.cancelBubble = true;
                handleNumberDoubleClick(i, "ruler");
              }}
              onTap={(e) => {
                e.cancelBubble = true;
                handleNumberClick(i, "ruler");
              }}
            >
              <Tag
                fill={rulerMarkings[i]?.length > 0 ? "#0066ff" : "transparent"}
                cornerRadius={3}
              />
              <Text
                text={String(i)}
                fontSize={10}
                fill={rulerMarkings[i]?.length > 0 ? "white" : "#666"}
                fontStyle={rulerMarkings[i]?.length > 0 ? "bold" : "normal"}
                offsetX={4}
              />
            </Label>
          ))}
        </Group>
        
        {/* Rotation handle */}
        {renderRotationHandle(rulerWidth - 15, rulerHeight / 2)}
      </Group>
    );
  };

  const renderProtractor = () => {
    const radius = 100;
    const innerRadius = radius - 20;

    return (
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={angle}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Protractor body */}
        <Group>
          {/* Outer semicircle */}
          <Path
            data={`M${-radius},0 A${radius},${radius} 0 0 1 ${radius},0 L0,0 Z`}
            fill="rgba(255, 255, 240, 0.9)"
            stroke="#333"
            strokeWidth={2}
            shadowColor="black"
            shadowBlur={5}
            shadowOpacity={0.3}
          />
          
          {/* Inner semicircle */}
          <Path
            data={`M${-innerRadius},0 A${innerRadius},${innerRadius} 0 0 1 ${innerRadius},0`}
            fill="transparent"
            stroke="#666"
            strokeWidth={1}
          />
        </Group>

        {/* Degree ticks and labels */}
        <Group>
          {[...Array(181)].map((_, deg) => {
            const rad = (deg * Math.PI) / 180;
            const tickLen = deg % 10 === 0 ? 12 : deg % 5 === 0 ? 8 : 4;
            const x1 = Math.cos(rad) * radius;
            const y1 = -Math.sin(rad) * radius;
            const x2 = Math.cos(rad) * (radius - tickLen);
            const y2 = -Math.sin(rad) * (radius - tickLen);
            
            return (
              <Line
                key={`tick-${deg}`}
                points={[x1, y1, x2, y2]}
                stroke={deg % 90 === 0 ? "#ff0000" : deg % 10 === 0 ? "#000" : "#666"}
                strokeWidth={deg % 10 === 0 ? 1.5 : 1}
              />
            );
          })}

          {/* Degree labels */}
          {[...Array(19)].map((_, i) => {
            const deg = i * 10;
            const rad = (deg * Math.PI) / 180;
            const x = Math.cos(rad) * (innerRadius - 15);
            const y = -Math.sin(rad) * (innerRadius - 15);
            
            return (
              <Label
                key={`label-${deg}`}
                x={x}
                y={y}
                onClick={(e) => {
                  e.cancelBubble = true;
                  handleNumberClick(deg, "protractor");
                }}
                onDblClick={(e) => {
                  e.cancelBubble = true;
                  handleNumberDoubleClick(deg, "protractor");
                }}
                onTap={(e) => {
                  e.cancelBubble = true;
                  handleNumberClick(deg, "protractor");
                }}
              >
                <Tag
                  fill={protractorMarkings[deg]?.length > 0 ? "#ff0000" : "transparent"}
                  cornerRadius={3}
                />
                <Text
                  text={`${deg}`}
                  fontSize={10}
                  fill={protractorMarkings[deg]?.length > 0 ? "white" : "#333"}
                  fontStyle={protractorMarkings[deg]?.length > 0 ? "bold" : "normal"}
                  align="center"
                  offsetX={deg >= 100 ? 8 : deg >= 10 ? 6 : 4}
                  offsetY={6}
                />
              </Label>
            );
          })}
        </Group>

        {/* Center point and base line */}
        <Circle x={0} y={0} radius={3} fill="#000" />
        <Line points={[-radius, 0, radius, 0]} stroke="#000" strokeWidth={1} />
        
        {/* Rotation handle */}
        {renderRotationHandle(radius - 15, 0)}
      </Group>
    );
  };

  const renderCompass = () => {
    const centerX = 80;
    const centerY = 80;
    const armEndX = centerX + Math.cos((compassArmAngle * Math.PI) / 180) * compassRadius;
    const armEndY = centerY + Math.sin((compassArmAngle * Math.PI) / 180) * compassRadius;

    return (
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={angle}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Compass body */}
        <Circle
          x={centerX}
          y={centerY}
          radius={compassRadius + 10}
          fill="rgba(240, 240, 240, 0.8)"
          stroke="#333"
          strokeWidth={2}
          shadowColor="black"
          shadowBlur={5}
          shadowOpacity={0.3}
        />

        {/* Compass arms */}
        <Group>
          {/* Fixed arm */}
          <Line
            points={[centerX, centerY, centerX, centerY - compassRadius]}
            stroke="#666"
            strokeWidth={4}
            lineCap="round"
          />
          
          {/* Moving arm */}
          <Line
            points={[centerX, centerY, armEndX, armEndY]}
            stroke="#333"
            strokeWidth={4}
            lineCap="round"
          />
        </Group>

        {/* Joint and endpoints */}
        <Circle x={centerX} y={centerY} radius={6} fill="#000" />
        <Circle x={centerX} y={centerY - compassRadius} radius={4} fill="#f00" />
        <Circle x={armEndX} y={armEndY} radius={4} fill="#00f" />
        
        {/* Radius measurement labels */}
        <Group>
          {[30, 40, 50, 60, 70, 80].map((radius) => (
            <Label
              key={`radius-${radius}`}
              x={centerX + 15}
              y={centerY - radius}
              onClick={(e) => {
                e.cancelBubble = true;
                handleNumberClick(radius, "compass");
              }}
              onDblClick={(e) => {
                e.cancelBubble = true;
                handleNumberDoubleClick(radius, "compass");
              }}
              onTap={(e) => {
                e.cancelBubble = true;
                handleNumberClick(radius, "compass");
              }}
            >
              <Tag
                fill={compassMarkings[radius]?.length > 0 ? "#0066ff" : "transparent"}
                cornerRadius={3}
              />
              <Text
                text={`${radius}mm`}
                fontSize={9}
                fill={compassMarkings[radius]?.length > 0 ? "white" : "#666"}
                fontStyle={compassMarkings[radius]?.length > 0 ? "bold" : "normal"}
              />
            </Label>
          ))}
        </Group>

        {/* Rotation handle for compass arm */}
        <Circle
          x={armEndX}
          y={armEndY}
          radius={10}
          fill="transparent"
          stroke="#ff4444"
          strokeWidth={2}
          onMouseDown={handleRotateStart}
          onTouchStart={handleRotateStart}
        />

        {/* Rotation handle for entire compass */}
        {renderRotationHandle(centerX + compassRadius + 20, centerY)}
      </Group>
    );
  };

  const renderSetSquare = (type: "45" | "60") => {
    const size = 200;
    const toolName = type === "45" ? "45 Set square" : "60 Set square";
    const height = type === "45" ? size : size * Math.tan(Math.PI/3);

    // Proper triangle points
    const points = type === "45" 
      ? [0, 0, size, 0, 0, size] // Right-angled isosceles triangle
      : [0, 0, size, 0, 0, height]; // 60-30 triangle
    
    const angleColor = type === "45" ? "#ff9900" : "#9900ff";

    return (
      <Group
        ref={groupRef}
        x={position.x}
        y={position.y}
        rotation={angle}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        {/* Triangle body */}
        <Line
          points={points}
          closed
          fill="rgba(240, 240, 240, 0.9)"
          stroke="#333"
          strokeWidth={2}
          shadowColor="black"
          shadowBlur={5}
          shadowOpacity={0.3}
        />

        {/* Measurement markings */}
        <Group>
          {[...Array(10)].map((_, i) => {
            const cm = i + 1;
            const pixelPos = cm * 15;
            if (pixelPos >= size - 20) return null;
            
            return (
              <Group key={`marking-${cm}`}>
                <Line 
                  points={[5, pixelPos, 15, pixelPos]} 
                  stroke="#000" 
                  strokeWidth={1} 
                />
                <Label
                  x={20}
                  y={pixelPos}
                  onClick={(e) => {
                    e.cancelBubble = true;
                    handleNumberClick(cm, toolName);
                  }}
                  onDblClick={(e) => {
                    e.cancelBubble = true;
                    handleNumberDoubleClick(cm, toolName);
                  }}
                  onTap={(e) => {
                    e.cancelBubble = true;
                    handleNumberClick(cm, toolName);
                  }}
                >
                  <Tag
                  fill={
                  type === "45"  ? (setSquare45Markings[cm]?.length > 0 ? angleColor : "transparent") : (setSquare60Markings[cm]?.length > 0 ? angleColor : "transparent")}
                    cornerRadius={3}
                  />
                  <Text 
                    text={`${cm}`} 
                    fontSize={8} 
                    fill={ type === "45" ? (setSquare45Markings[cm]?.length > 0 ? "white" : "#000") : (setSquare60Markings[cm]?.length > 0 ? "white" : "#000")}
                  />
                </Label>
              </Group>
            );
          })}
        </Group>

        {/* Angle indicators */}
        <Group>
          {type === "45" && (
            <>
              <Text x={25} y={25} text="45°" fontSize={12} fill={angleColor} fontStyle="bold" />
              <Text x={size - 30} y={15} text="90°" fontSize={12} fill={angleColor} fontStyle="bold" />
            </>
          )}
          {type === "60" && (
            <>
              <Text x={25} y={25} text="60°" fontSize={12} fill={angleColor} fontStyle="bold" />
              <Text x={size - 40} y={15} text="30°" fontSize={12} fill={angleColor} fontStyle="bold" />
            </>
          )}
        </Group>

        {/* Rotation handle */}
        {renderRotationHandle(size - 20, 20)}
      </Group>
    );
  };

  const renderScale = (scaleId: string) => {
    switch (scaleId) {
      case "ruler":
        return renderRuler();
      case "protractor":
        return renderProtractor();
      case "compass":
        return renderCompass();
      case "45 Set square":
        return renderSetSquare("45");
      case "60 Set square":
        return renderSetSquare("60");
      default:
        return null;
    }
  };

  // FIXED: Proper rendering of board markings
  const renderBoardMarkings = () => {
    return boardMarkings.map((mark) => {
      if (mark.type === "angle") {
        // For angles, draw two lines from the center
        const baseAngleRad = ((mark.rotation || 0) * Math.PI) / 180;
        const targetAngleRad = ((mark.rotation || 0) + mark.length) * Math.PI / 180;
        const lineLength = 150;

        const baseEndX = mark.x1 + Math.cos(baseAngleRad) * lineLength;
        const baseEndY = mark.y1 + Math.sin(baseAngleRad) * lineLength;
        const targetEndX = mark.x1 + Math.cos(targetAngleRad) * lineLength;
        const targetEndY = mark.y1 + Math.sin(targetAngleRad) * lineLength;

        // Draw arc
        const arcRadius = 40;
        const arcPath = `M
          ${mark.x1 + Math.cos(baseAngleRad) * arcRadius}
          ${mark.y1 + Math.sin(baseAngleRad) * arcRadius}
          A ${arcRadius} ${arcRadius} 0 ${mark.length > 180 ? 1 : 0} 1
          ${mark.x1 + Math.cos(targetAngleRad) * arcRadius}
          ${mark.y1 + Math.sin(targetAngleRad) * arcRadius}
        `;

        const textX = mark.x1 + Math.cos(baseAngleRad + (targetAngleRad - baseAngleRad) / 2) * (arcRadius + 15);
        const textY = mark.y1 + Math.sin(baseAngleRad + (targetAngleRad - baseAngleRad) / 2) * (arcRadius + 15);

        return (
          <Group key={mark.id}>
            {/* Base line (dashed) */}
            <Line
              points={[mark.x1, mark.y1, baseEndX, baseEndY]}
              stroke="#666"
              strokeWidth={2}
              strokeDasharray={[5, 5]}
            />
            {/* Target line (solid) */}
            <Line
              points={[mark.x1, mark.y1, targetEndX, targetEndY]}
              stroke={mark.color}
              strokeWidth={3}
            />
            {/* Angle arc */}
            <Path
              data={arcPath}
              fill="none"
              stroke={mark.color}
              strokeWidth={2}
            />
            {/* Center point */}
            <Circle
              x={mark.x1}
              y={mark.y1}
              radius={4}
              fill={mark.color}
            />
            {/* Angle label */}
            <Text
              x={textX}
              y={textY}
              text={`${mark.length}°`}
              fontSize={12}
              fill={mark.color}
              fontStyle="bold"
              offsetX={-10}
              offsetY={-6}
            />
          </Group>
        );
      }

      if (mark.type === "circle") {
        return (
          <Group key={mark.id}>
            <Circle
              x={mark.x1}
              y={mark.y1}
              radius={mark.x2}
              stroke={mark.color}
              strokeWidth={2}
            />
            <Text
              x={mark.x1}
              y={mark.y1 - mark.x2 - 15}
              text={`${mark.length} mm`}
              fontSize={12}
              fill={mark.color}
              fontStyle="bold"
              offsetX={-15}
            />
          </Group>
        );
      }

      // Default to line type
      return (
        <Group key={mark.id}>
          <Line
            points={[mark.x1, mark.y1, mark.x2, mark.y2]}
            stroke={mark.color}
            strokeWidth={3}
          />
          <Text
            x={(mark.x1 + mark.x2) / 2}
            y={(mark.y1 + mark.y2) / 2 - 10}
            text={`${mark.length} ${mark.color === "#0066ff" ? "cm" : ""}`}
            fontSize={12}
            fill={mark.color}
            fontStyle="bold"
            offsetX={-10}
          />
        </Group>
      );
    });
  };

  if (!scaleId) return null;

  return (
    <div style={{ 
      position: "fixed", 
      top: 0, 
      left: 0, 
      width: "100vw", 
      height: "100vh", 
      pointerEvents: "none",
      zIndex: 1000,
      touchAction: "none"
    }}>
      {/* Board markings layer - render directly on stage */}
      {renderBoardMarkings()}

      {/* Tool layer */}
      <div style={{ pointerEvents: "auto" }}>
        {renderScale(scaleId)}
      </div>
    </div>
  );
};

export default GeometryBox;