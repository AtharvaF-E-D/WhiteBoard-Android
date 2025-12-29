import React from 'react';
import { Tool } from '../types/types';
import { IoMdClose } from "react-icons/io";

interface ShapeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShapeSelect: (shape: Tool) => void;
}

const shapes = [
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'circle', label: 'Circle' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'line', label: 'Line' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'star', label: 'Star' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'pentagon', label: 'Pentagon' },
  { id: 'trapezium', label: 'Trapezium' },
  { id: 'semicircle', label: 'Semicircle' },
  { id: 'round_rectangle', label: 'Round Rectangle' },
  { id: 'parallelogram', label: 'Parallelogram' },
  { id: 'cylinder', label: 'Cylinder' },
  { id: 'cube', label: 'Cube' },
  { id: 'cone', label: 'Cone' },
  { id: 'sphere', label: 'Sphere' },
  { id: 'prism', label: 'Prism' },
];

const ShapeModal: React.FC<ShapeModalProps> = ({ isOpen, onClose, onShapeSelect }) => {
  if (!isOpen) return null;
  return (
    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-white rounded-lg shadow-xl p-4 min-w-[320px] max-w-[420px] flex flex-col gap-2 border border-gray-200 z-30 animate-fade-in">
      {/* Close button */}
      <button
        className="absolute top-1 right-0.5 text-gray-400 hover:text-gray-700"
        onClick={onClose}
        title="Close"
      >
        <IoMdClose />
      </button>
      <div className="flex justify-between items-center mb-2 pr-6">
        <h3 className="text-lg font-semibold">Select Shape</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {shapes.map((shape) => (
          <button
            key={shape.id}
            onClick={() => onShapeSelect(shape.id as Tool)}
            className="flex items-center px-2 py-1 rounded hover:bg-blue-100 text-left"
          >
            <span className="ml-2">{shape.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ShapeModal; 