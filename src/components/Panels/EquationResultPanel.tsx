import { RecognitionResult } from "./EquationRecnigationPanel";
import { sanitizeEquation } from "../../utils/sanitizeEquation";
import { BlockMath, InlineMath } from "react-katex";
import { IoMdClose } from "react-icons/io";

interface EquationResultPanelProps {
  result?: RecognitionResult | null;
  onClose?: () => void; // accept optional onClose callback
}

const EquationResultPanel: React.FC<EquationResultPanelProps> = ({ result, onClose }) => {
  if (!result) {
    return (
      <div className="flex-1 bg-gray-100 rounded-lg border border-gray-300 flex flex-col justify-center items-center">
        <p className="text-gray-500">No equation recognized yet.</p>
      </div>
    );
  }

  const safeEquation = sanitizeEquation(result.equation);

  // ✅ Split explanation by "Step X:" and format each as separate line
  const formatSteps = (explanation: string) => {
  const stepMatches = explanation.match(/Step \d+:(.*?)(?=Step \d+:|$)/gs) || [];
  
  if (!stepMatches.length) {
    return <p className="text-gray-700 leading-relaxed">{explanation}</p>;
  }

  const renderInlineMath = (text: string) => {
    // ✅ Detect common LaTeX patterns: a^2, x_1, \frac{}, etc.
    const mathRegex = /([a-zA-Z][a-zA-Z0-9]*\^[0-9]+|[a-zA-Z][a-zA-Z0-9]*_[a-zA-Z0-9]+|\([a-zA-Z]+\)|√\([^)]+\))/gi;
    
    let lastIndex = 0;
    const parts: React.ReactNode[] = [];
    
    let match;
    while ((match = mathRegex.exec(text)) !== null) {
      // Add text before math
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      
      // Wrap math in InlineMath
      parts.push(
        <InlineMath 
          key={parts.length} 
          math={match[0]} 
        />
      );
      
      lastIndex = match.index + match[0].length;
    }
    
    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    
    return parts;
  };

  return stepMatches.map((step, i) => {
    const stepNumMatch = step.match(/Step (\d+)/);
    const stepNum = stepNumMatch ? stepNumMatch[1] : i + 1;
    const stepContent = step.replace(/Step \d+:\s*/, '').trim();
    
    return (
      <div key={i} className="mb-4">
        <span className="font-semibold text-gray-900 text-base">Step {stepNum}:</span>{' '}
        <span className="text-gray-700 leading-relaxed text-sm">
          {renderInlineMath(stepContent)}
        </span>
      </div>
      );
    });
  };


  return (
    <div className="bg-gray-100 rounded-lg border border-gray-300 flex flex-col h-full p-4 relative overflow-y-auto">
      {/* Close button */}
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-300 transition-colors"
          aria-label="Close result panel"
          title="Close"
        >
          <IoMdClose size={20} />
        </button>
      )}

      {/* Equation */}
      <div className="text-purple-700 font-semibold text-xl sm:text-2xl mb-6 max-w-full overflow-x-auto">
        <BlockMath math={safeEquation} errorColor="#f87171" />
      </div>

      {/* ✅ Formatted Steps */}
      <div className="space-y-3">
        <div>
          <strong className="text-gray-800 block mb-2 font-semibold border-b border-gray-300 pb-1">
            Explanation
          </strong>
          <div className="text-sm leading-relaxed">
            {formatSteps(result.explanation)}
          </div>
        </div>

        <div>
          <strong className="text-gray-700 block mb-2 font-semibold">
            Example
          </strong>
          <p className="text-gray-600 text-sm">{result.example}</p>
        </div>
      </div>

    </div>
  );
};


export default EquationResultPanel;
