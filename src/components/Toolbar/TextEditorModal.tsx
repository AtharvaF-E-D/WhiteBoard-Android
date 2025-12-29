import React from 'react';

interface TextEditorModalProps {
  isOpen: boolean;
  textValue: string;
  onTextChange: (text: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

const TextEditorModal: React.FC<TextEditorModalProps> = ({
  isOpen,
  textValue,
  onTextChange,
  onSave,
  onCancel
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-30">
      <div className="bg-white rounded-lg p-4 w-80">
        <h3 className="text-lg font-semibold mb-4">Edit Text</h3>
        <textarea
          value={textValue}
          onChange={(e) => onTextChange(e.target.value)}
          className="w-full h-32 p-2 border rounded-md resize-none"
          placeholder="Enter your text..."
          autoFocus
        />
        <div className="flex gap-2 mt-4">
          <button
            onClick={onSave}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Save
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextEditorModal;