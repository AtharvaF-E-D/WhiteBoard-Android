
import React from 'react';

const InstructionsPanel: React.FC = () => {
  return (
    <div className="absolute bottom-4 left-4 z-10 bg-white rounded-lg shadow-lg p-3 text-sm max-w-xs">
      <p className="font-medium mb-1">Instructions:</p>
      <ul className="text-gray-600 space-y-1 text-xs">
        <li>• Select tools from bottom toolbar</li>
        <li>• Double-click text to edit</li>
        <li>• Use mouse wheel to zoom</li>
        <li>• Pan tool to move around</li>
        <li>• Upload images with upload button</li>
      </ul>
    </div>
  );
};

export default InstructionsPanel;