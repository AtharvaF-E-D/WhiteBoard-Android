/* eslint-disable no-irregular-whitespace */
import React, {
  useRef,
  useState,
  useCallback,
  useEffect,
} from "react";
import { Sparkle, Trash2, Undo2 } from "lucide-react";
import { IoMdClose } from "react-icons/io";
import { Stage, Layer, Line, Image } from "react-konva";
import Konva from "konva";
import "katex/dist/katex.min.css";
import { predictApi } from "../../utils/api/whiteboard-api/predict";

/* ================= TYPES ================= */

interface ApiSuggestion {
  label: string;
  src: string;
  collection: string;
}

interface RecognitionResult {
  suggestions: ApiSuggestion[];
}

interface AutoDrawPanelProps {
  header: string;
  onClose: () => void;
  onResult?: (data: RecognitionResult) => void;
}

/* ================= COMPONENT ================= */

const AutoDrawPanel: React.FC<AutoDrawPanelProps> = ({
  header,
  onClose,
  onResult,
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const isDrawing = useRef(false);
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  /* ================= STATE ================= */

  // ✅ IMPORTANT: each line = number[]
  const [lines, setLines] = useState<number[][]>([]);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<Konva.ImageConfig[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(true);

  /* ================= DRAWING ================= */

  const startDrawing = (e: any) => {
    e.evt?.preventDefault();
    isDrawing.current = true;

    setLines((prev) => [...prev, []]);
  };

  const draw = (e: any) => {
    if (!isDrawing.current) return;

    const stage = stageRef.current;
    if (!stage) return;

    const point = stage.getPointerPosition();
    if (!point) return;

    e.evt?.preventDefault();

    setLines((prevLines) => {
      const lastLine = prevLines[prevLines.length - 1];
      const updatedLine = lastLine.concat([point.x, point.y]);

      return [...prevLines.slice(0, -1), updatedLine];
    });

    debouncedRecognize();
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  /* ================= ACTIONS ================= */

  const handleUndo = () => {
    setLines((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setLines([]);
    setImages([]);
    setResult(null);
  };

  /* ================= SVG REPLACEMENT ================= */

  const replaceWithSvg = useCallback(async (svgUrl: string) => {
    setLines([]);
    setImages([]);

    const img = new window.Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      const stage = stageRef.current;
      if (!stage) return;

      const imageConfig: Konva.ImageConfig = {
        x: stage.width() / 2 - 40,
        y: stage.height() / 2 - 40,
        image: img,
        width: 80,
        height: 80,
        draggable: true,
        stroke: "#666",
        strokeWidth: 1,
      };

      setImages([imageConfig]);
    };

    img.onerror = () => console.error("Failed to load SVG:", svgUrl);
    img.src = svgUrl;
  }, []);

  /* ================= RECOGNITION ================= */

  const recognizeDrawing = useCallback(async () => {
    const stage = stageRef.current;
    if (!stage || lines.length === 0) return;

    const tempCanvas = stage.toCanvas({ pixelRatio: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = tempCanvas.width;
    canvas.height = tempCanvas.height;

    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tempCanvas, 0, 0);

    const dataUrl = canvas.toDataURL("image/png");
    setLoading(true);

    try {
      const apiResponse = await predictApi({ image_base64: dataUrl });

      const realResult: RecognitionResult = {
        suggestions: apiResponse.suggestions || [],
      };

      setResult(realResult);
      onResult?.(realResult);
    } catch (err) {
      console.error("Recognition API error:", err);
    } finally {
      setLoading(false);
    }
  }, [lines, onResult]);

  const debouncedRecognize = useCallback(() => {
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    debounceTimeout.current = setTimeout(() => {
      recognizeDrawing();
    }, 800);
  }, [recognizeDrawing]);

  useEffect(() => {
    return () => {
      if (debounceTimeout.current) clearTimeout(debounceTimeout.current);
    };
  }, []);

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-2xl p-6 min-w-[900px] h-[600px] flex flex-col gap-4 border border-gray-600">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Sparkle className="w-6 h-6 text-yellow-500" />
          {header}
        </h2>
        <button
          className="p-2 border rounded-full hover:scale-105"
          onClick={onClose}
        >
          <IoMdClose size={20} />
        </button>
      </div>

      {/* CANVAS */}
      <div className="flex-1 border rounded-lg bg-gray-100 relative">
        <Stage
          ref={stageRef}
          width={850}
          height={400}
          className="bg-white"
          listening
          perfectDrawEnabled={false}
          onMouseDown={startDrawing}
          onMousemove={draw}
          onMouseup={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        >
          <Layer>
            {lines.map((line, i) => (
              <Line
                key={i}
                points={line}
                stroke="black"
                strokeWidth={2}
                lineCap="round"
                lineJoin="round"
                tension={0.4}
              />
            ))}

            {images.map((img, i) => (
              <Image key={i} {...img} />
            ))}
          </Layer>
        </Stage>

        {/* SUGGESTIONS */}
        {result && showSuggestions && (
          <div className="absolute bottom-4 left-4 right-4 bg-gray-100 p-2 rounded flex gap-2 overflow-x-auto">
            {result.suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => replaceWithSvg(s.src)}
                className="w-28 h-10 bg-white border rounded"
                style={{
                  backgroundImage: `url(${s.src})`,
                  backgroundSize: "contain",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "center",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* TOOLS */}
      <div className="flex gap-3">
        <button
          onClick={handleUndo}
          disabled={!lines.length}
          className="px-4 py-2 bg-blue-300 rounded flex gap-2"
        >
          <Undo2 size={16} />
          Undo
        </button>
        <button
          onClick={handleClear}
          className="px-4 py-2 bg-red-300 rounded flex gap-2"
        >
          <Trash2 size={16} />
          Clear
        </button>
      </div>
    </div>
  );
};

export default AutoDrawPanel;
