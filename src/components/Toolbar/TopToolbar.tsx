import React, { useState, useRef, useEffect } from "react";
import { Move, ZoomIn, ZoomOut, RotateCcw, ChevronDown, Clock } from "lucide-react";
import { Tool } from "../../types/types";
import { FaRegShareFromSquare } from "react-icons/fa6";
import Timer from "../../common/Timer";
import SharePanel from "../../common/SharePanel";

const TopToolbar: React.FC<{
  tool: Tool;
  onToolChange: (tool: Tool) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  scale: number;
  color: string;
  onColorChange: (color: string) => void;
  onShare: () => void;
}> = ({ tool, onToolChange, onZoomIn, onZoomOut, onResetView, scale, color, onColorChange, onShare }) => {
  return (
    <>
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg p-2 flex gap-2">
        <button
          onClick={() => onToolChange("pan")}
          className={`p-2 rounded-md transition-colors ${
            tool === "pan" ? "bg-blue-500 text-white" : "bg-gray-200 hover:bg-gray-300"
          }`}
          title="Pan"
        >
          <Move size={16} />
        </button>
        <div className="w-px bg-gray-300"></div>
        <button
          onClick={onZoomIn}
          className="p-2 rounded-md bg-gray-200 hover:bg-gray-300 transition-colors"
          title="Zoom In"
        >
          <ZoomIn size={16} />
        </button>
        <button
          onClick={onZoomOut}
          className="p-2 rounded-md bg-gray-200 hover:bg-gray-300 transition-colors"
          title="Zoom Out"
        >
          <ZoomOut size={16} />
        </button>
        <button
          onClick={onResetView}
          className="p-2 rounded-md bg-gray-200 hover:bg-gray-300 transition-colors"
          title="Reset View"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button
          onClick={onShare}
          className="p-2 rounded-md bg-white hover:bg-gray-100 transition-colors shadow-lg"
          title="Share"
        >
          <FaRegShareFromSquare size={20} />
        </button>
        <div className="bg-white rounded-lg shadow-lg p-2">
          <span className="text-sm font-medium">{Math.round(scale * 100)}%</span>
        </div>
      </div>

      <div className="absolute top-20 left-4 z-10 bg-white rounded-lg shadow-lg p-2">
        <input
          type="color"
          value={color}
          onChange={(e) => onColorChange(e.target.value)}
          className="w-8 h-8 rounded border cursor-pointer"
          title="Color"
        />
      </div>
    </>
  );
};

export default TopToolbar;
