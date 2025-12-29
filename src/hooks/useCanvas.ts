import { useRef, useEffect, useState } from 'react';
import { Point, DrawingPath, Shape,} from '../types/whiteboard';

export const useCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        setCtx(context);
      }
    }
  }, []);

  const clearCanvas = () => {
    if (ctx && canvasRef.current) {
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  };

  const drawPath = (path: DrawingPath) => {
    if (!ctx || path.points.length < 2) return;

    ctx.globalCompositeOperation = path.tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = path.color;
    ctx.lineWidth = path.width;

    ctx.beginPath();
    ctx.moveTo(path.points[0].x, path.points[0].y);

    for (let i = 1; i < path.points.length; i++) {
      ctx.lineTo(path.points[i].x, path.points[i].y);
    }

    ctx.stroke();
  };

  const drawShape = (shape: Shape) => {
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = shape.color;
    ctx.lineWidth = shape.width;

    const { startPoint, endPoint, type } = shape;
    const width = endPoint.x - startPoint.x;
    const height = endPoint.y - startPoint.y;

    ctx.beginPath();

    switch (type) {
      case 'rectangle':
        ctx.rect(startPoint.x, startPoint.y, width, height);
        break;
      case 'circle':
        const radius = Math.sqrt(width * width + height * height) / 2;
        const centerX = startPoint.x + width / 2;
        const centerY = startPoint.y + height / 2;
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        break;
      case 'triangle':
        ctx.moveTo(startPoint.x + width / 2, startPoint.y);
        ctx.lineTo(startPoint.x, endPoint.y);
        ctx.lineTo(endPoint.x, endPoint.y);
        ctx.closePath();
        break;
      case 'line':
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(endPoint.x, endPoint.y);
        break;
      case 'arrow':
        const arrowLength = Math.sqrt(width * width + height * height);
        const angle = Math.atan2(height, width);
        const arrowSize = Math.min(20, arrowLength / 3);

        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(endPoint.x, endPoint.y);

        ctx.lineTo(
          endPoint.x - arrowSize * Math.cos(angle - Math.PI / 6),
          endPoint.y - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(endPoint.x, endPoint.y);
        ctx.lineTo(
          endPoint.x - arrowSize * Math.cos(angle + Math.PI / 6),
          endPoint.y - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        break;
      case 'star': {
        const spikes = 5;
        const outerRadius = Math.min(Math.abs(width), Math.abs(height)) / 2;
        const innerRadius = outerRadius / 2.5;
        const centerX = startPoint.x + width / 2;
        const centerY = startPoint.y + height / 2;

        let rot = Math.PI / 2 * 3;
        let x = centerX;
        let y = centerY;
        const step = Math.PI / spikes;

        ctx.moveTo(centerX, centerY - outerRadius);
        for (let i = 0; i < spikes; i++) {
          x = centerX + Math.cos(rot) * outerRadius;
          y = centerY + Math.sin(rot) * outerRadius;
          ctx.lineTo(x, y);
          rot += step;

          x = centerX + Math.cos(rot) * innerRadius;
          y = centerY + Math.sin(rot) * innerRadius;
          ctx.lineTo(x, y);
          rot += step;
        }
        ctx.lineTo(centerX, centerY - outerRadius);
        ctx.closePath();
        break;
      }

      case 'hexagon':
      case 'pentagon': {
        const sides = type === 'hexagon' ? 6 : 5;
        const radius = Math.min(Math.abs(width), Math.abs(height)) / 2;
        const centerX = startPoint.x + width / 2;
        const centerY = startPoint.y + height / 2;

        for (let i = 0; i <= sides; i++) {
          const angle = (2 * Math.PI * i) / sides;
          const x = centerX + radius * Math.cos(angle);
          const y = centerY + radius * Math.sin(angle);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        break;
      }

      case 'trapezium': {
        ctx.moveTo(startPoint.x + width * 0.25, startPoint.y);
        ctx.lineTo(startPoint.x + width * 0.75, startPoint.y);
        ctx.lineTo(endPoint.x, endPoint.y);
        ctx.lineTo(startPoint.x, endPoint.y);
        ctx.closePath();
        break;
      }

      case 'semicircle': {
        const radius = Math.min(Math.abs(width), Math.abs(height)) / 2;
        const centerX = startPoint.x + width / 2;
        const centerY = startPoint.y + height / 2;

        ctx.moveTo(centerX - radius, centerY);
        ctx.arc(centerX, centerY, radius, Math.PI, 0, false);
        ctx.lineTo(centerX + radius, centerY);
        ctx.closePath();
        break;
      }

      case 'round_rectangle': {
        const r = Math.min(20, Math.abs(width / 5), Math.abs(height / 5));
        const x = startPoint.x;
        const y = startPoint.y;
        const w = width;
        const h = height;

        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
        break;
      }

      case 'parallelogram': {
        ctx.moveTo(startPoint.x + width * 0.25, startPoint.y);
        ctx.lineTo(endPoint.x, startPoint.y);
        ctx.lineTo(endPoint.x - width * 0.25, endPoint.y);
        ctx.lineTo(startPoint.x, endPoint.y);
        ctx.closePath();
        break;
      }

      case 'cylinder': {
        const rx = Math.abs(width / 2);
        const ry = Math.abs(height / 6);
        const cx = startPoint.x + width / 2;
        const topY = startPoint.y;
        const bottomY = endPoint.y;

        ctx.ellipse(cx, topY, rx, ry, 0, 0, 2 * Math.PI); // top ellipse
        ctx.moveTo(startPoint.x, topY);
        ctx.lineTo(startPoint.x, bottomY);
        ctx.ellipse(cx, bottomY, rx, ry, 0, 0, Math.PI); // bottom arc
        ctx.lineTo(endPoint.x, topY);
        ctx.closePath();
        break;
      }

      case 'cube': {
        const offset = Math.min(Math.abs(width), Math.abs(height)) / 4;

        // Front face
        ctx.rect(startPoint.x, startPoint.y, width, height);

        // Back face
        ctx.moveTo(startPoint.x + offset, startPoint.y - offset);
        ctx.rect(startPoint.x + offset, startPoint.y - offset, width, height);

        // Connect corners
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(startPoint.x + offset, startPoint.y - offset);
        ctx.moveTo(startPoint.x + width, startPoint.y);
        ctx.lineTo(startPoint.x + width + offset, startPoint.y - offset);
        ctx.moveTo(startPoint.x, startPoint.y + height);
        ctx.lineTo(startPoint.x + offset, startPoint.y + height - offset);
        ctx.moveTo(startPoint.x + width, startPoint.y + height);
        ctx.lineTo(startPoint.x + width + offset, startPoint.y + height - offset);
        break;
      }

      case 'cone': {
        const baseRadius = Math.abs(width / 2);
        const centerX = startPoint.x + width / 2;
        const baseY = endPoint.y;

        ctx.moveTo(centerX, startPoint.y);
        ctx.lineTo(startPoint.x, baseY);
        ctx.lineTo(endPoint.x, baseY);
        ctx.closePath();

        ctx.moveTo(startPoint.x, baseY);
        ctx.arc(centerX, baseY, baseRadius, Math.PI, 0, false);
        break;
      }

      case 'sphere': {
        const rx = Math.abs(width / 2);
        const ry = Math.abs(height / 2);
        const centerX = startPoint.x + width / 2;
        const centerY = startPoint.y + height / 2;

        ctx.ellipse(centerX, centerY, rx, ry, 0, 0, 2 * Math.PI);
        ctx.moveTo(centerX - rx, centerY);
        ctx.ellipse(centerX, centerY, rx, ry / 4, 0, 0, 2 * Math.PI); // horizontal line for 3D effect
        break;
      }

      case 'prism': {
        const offset = Math.abs(width / 3);

        ctx.moveTo(startPoint.x, endPoint.y);
        ctx.lineTo(startPoint.x + width / 2, startPoint.y);
        ctx.lineTo(endPoint.x, endPoint.y);
        ctx.closePath();

        ctx.moveTo(startPoint.x + width / 2, startPoint.y);
        ctx.lineTo(startPoint.x + width / 2, endPoint.y);
        break;
      }

    }

    ctx.stroke();
  };

  const redrawCanvas = (
    paths: DrawingPath[],
    shapes: Shape[],
  ) => {
    clearCanvas();

    paths.forEach(drawPath);
    shapes.forEach(drawShape);
  };

  return {
    canvasRef,
    ctx,
    clearCanvas,
    drawPath,
    drawShape,
    redrawCanvas,
  };
};