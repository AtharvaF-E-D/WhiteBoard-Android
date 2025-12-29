import React, { useState } from "react";
import { Sparkles, Search, FunctionSquare, Atom } from "lucide-react";
import EquationRecognisePanel, { RecognitionResult } from "../components/Panels/EquationRecnigationPanel";
import EquationResultPanel from "../components/Panels/EquationResultPanel";
import toast from "react-hot-toast";
import AutoDrawPanel from "../components/Panels/AutoDrawPanel";

interface MagicPenModalProps {
  isOpen: boolean;
  onClose: () => void;
  setCircleData: React.Dispatch<React.SetStateAction<boolean>>;
}

const points = [
  { label: "AI Auto Draw", icon: <Sparkles size={20} className="text-purple-400" /> },
  { label: "Circle to Search", icon: <Search size={20} className="text-blue-400" /> },
  { label: "Math Recognition", icon: <FunctionSquare size={20} className="text-green-400" /> },
  { label: "Chemical Equation Recognition", icon: <Atom size={20} className="text-pink-400" /> },
];

const MagicPenModal: React.FC<MagicPenModalProps> = ({ isOpen, onClose, setCircleData }) => {
  const [option, setOption] = useState<string>("");
  const [aiData, setAiData] = useState<RecognitionResult | null>(null);

  if (!isOpen) return null;

  const handleOptions = (data: string) => {
    setOption(data);
    if (data === "Circle to Search") {
      setCircleData(true);
      toast.success('Draw a circle around image');
    }
  };

  const handleExplainWithAI = (data: RecognitionResult) => {
    setAiData(data);
  };

  if (option === "Math Recognition" || option === "Chemical Equation Recognition") {

    return (
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
        rounded-lg shadow-xl z-30 bg-white min-w-[1000px] min-h-[620px] p-4 flex gap-4`}
      >
        <div style={{ flex: 1, minWidth: 0, overflow: "auto" }}>
          <EquationRecognisePanel
            header={option}
            onClose={() => setOption("")}
            option={option}
            onExplainWithAI={handleExplainWithAI}
          />
        </div>
        {aiData && (
          <div style={{ flex: 1, minWidth: 0, overflow: "auto" }}>
            <EquationResultPanel result={aiData} onClose={() => setAiData(null)} />
          </div>
        )}
      </div>
    );
  }

  if(option === "AI Auto Draw"){
    return (
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 
        rounded-lg shadow-xl z-30 bg-white min-w-[1000px] min-h-[620px] p-4 flex gap-4`}
      >
        <AutoDrawPanel 
          header="Draw & Recognize" 
          onClose={() => setOption("")}
          onResult={(result) => console.log('Result:', result)}
        />
      </div>
    )
  }

  return (
    <div className="absolute bottom-20 left-1/3 -translate-x-1/2 bg-gray-800 rounded-lg shadow-xl p-4 min-w-[240px] flex flex-col gap-2 border border-gray-700 z-30 animate-fade-in">
      <button
        className="absolute top-2 right-2 text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-700 transition-colors"
        onClick={onClose}
        aria-label="Close"
      >
        &#10005;
      </button>
      <h2 className="text-xl font-semibold mb-3 text-purple-300 flex items-center gap-2">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 21h6" />
          <path d="M9 21V3" />
          <path d="M9 3l-2 2" />
          <path d="M9 3l2 2" />
          <path d="M16 7l2-2" />
          <path d="M16 7l-2-2" />
          <path d="M16 7v10" />
          <path d="M16 17l2 2" />
          <path d="M16 17l-2 2" />
        </svg>
        Magic Pen
      </h2>
      <ul className="space-y-3 text-gray-200">
        {points.map((point) => (
          <li
            key={point.label}
            onClick={() => {
              handleOptions(point.label);
            }}
            className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-700 cursor-pointer transition-colors"
          >
            {point.icon}
            <span>{point.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MagicPenModal;
