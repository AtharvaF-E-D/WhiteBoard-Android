import { Loader2, Sparkle, Trash2, Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { IoMdClose } from "react-icons/io";
import { Stage, Layer, Line } from "react-konva";
import Konva from "konva";
import "katex/dist/katex.min.css";
import { BlockMath } from "react-katex";
import { RecognizeEquation } from "../../utils/api/whiteboard-api/equation";
import { RecognizeChemicalEquation } from "../../utils/api/whiteboard-api/chemEquation";
import { sanitizeEquation } from "../../utils/sanitizeEquation";

export interface RecognitionResult {
  equation: string;
  explanation: string;
  example: string;
}

interface EquationRecnigationProps {
  header: string;
  onClose: () => void;
  option: string;
  onExplainWithAI?: (data: RecognitionResult) => void;
}

const EquationRecognisePanel: React.FC<EquationRecnigationProps> = ({
  header,
  onClose,
  option,
  onExplainWithAI,
}) => {
  const stageRef = useRef<Konva.Stage>(null);
  const isDrawing = useRef(false);

  // ✅ FIXED: number[][] (each line is number[])
  const [lines, setLines] = useState<number[][]>([]);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [loading, setLoading] = useState(false);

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

    setLines((prev) => {
      const lastLine = prev[prev.length - 1];
      const updatedLine = lastLine.concat([point.x, point.y]);
      return [...prev.slice(0, -1), updatedLine];
    });
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  /* ================= ACTIONS ================= */

  const handleUndo = () => setLines((prev) => prev.slice(0, -1));

  const handleClear = () => {
    setLines([]);
    setResult(null);
  };

  /* ================= RECOGNITION ================= */

  const handleRecognise = async () => {
    const stage = stageRef.current;
    if (!stage) return;

    const tempCanvas = stage.toCanvas({ pixelRatio: 2 });
    const canvas = document.createElement("canvas");
    canvas.width = tempCanvas.width;
    canvas.height = tempCanvas.height;

    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(tempCanvas, 0, 0);

    setLoading(true);
    setResult(null);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const file = new File([blob], "capture.jpeg", { type: "image/jpeg" });
      const formData = new FormData();
      formData.append("file", file);

      try {
        let rawResult: RecognitionResult;

        if (option === "Math Recognition") {
          rawResult = await RecognizeEquation(formData);
        } else {
          rawResult = await RecognizeChemicalEquation(formData);
        }

        setResult({
          equation: sanitizeEquation(rawResult.equation),
          explanation: rawResult.explanation,
          example: rawResult.example,
        });
      } catch (err) {
        setResult({
          equation: "a^2 + b^2 = c^2",
          explanation: "Recognition failed.",
          example: "3² + 4² = 5²",
        });
      } finally {
        setLoading(false);
      }
    }, "image/jpeg");
  };

  const handleExplainWithAI = () => {
    if (result && onExplainWithAI) {
      onExplainWithAI(result);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="bg-white rounded-2xl p-6 min-w-[900px] h-[600px] flex flex-col gap-4 border border-gray-600">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Sparkle className="w-6 h-6 text-yellow-500" />
          {header}
        </h2>
        <button onClick={onClose} className="p-2 border rounded-full">
          <IoMdClose size={20} />
        </button>
      </div>

      {/* CANVAS */}
      <div className="flex-1 bg-gray-100 rounded-lg border overflow-hidden">
        <Stage
          ref={stageRef}
          width={950}
          height={400}
          className="bg-white"
          listening
          perfectDrawEnabled={false}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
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
          </Layer>
        </Stage>
      </div>

      {/* TOOLS */}
      <div className="flex gap-3">
        <button
          onClick={handleUndo}
          disabled={!lines.length}
          className="px-4 py-2 bg-blue-300 rounded"
        >
          <Undo2 size={16} /> Undo
        </button>

        <button
          onClick={handleClear}
          disabled={!lines.length}
          className="px-4 py-2 bg-red-300 rounded"
        >
          <Trash2 size={16} /> Clear
        </button>

        <button
          onClick={handleRecognise}
          disabled={!lines.length || loading}
          className="px-4 py-2 bg-green-300 rounded"
        >
          {loading && <Loader2 className="animate-spin w-4 h-4" />}
          Recognise
        </button>
      </div>

      {/* RESULT */}
      {result && (
        <div className="flex-1 bg-gray-100 rounded-lg border p-6 text-center">
          <BlockMath math={result.equation} />
          <button
            onClick={handleExplainWithAI}
            className="mt-6 px-6 py-3 bg-purple-600 text-white rounded-xl"
          >
            ✨ Explain with AI
          </button>
        </div>
      )}
    </div>
  );
};

export default EquationRecognisePanel;
