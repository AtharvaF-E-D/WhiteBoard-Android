import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TextObject } from '../types/types';

interface TextInputProps {
  position: { x: number; y: number };
  onComplete: (text: string) => void;
  onCancel: () => void;
  color: string;
  fontSize: number;
  width: number;
  height: number;
  onResize: (width: number, height: number) => void;
  isSelected: boolean;
  textSelectionState?: any; // Or remove it entirely
  setTexts?: React.Dispatch<React.SetStateAction<TextObject[]>>
}

export const TextInput: React.FC<TextInputProps> = ({
  position,
  onComplete,
  onCancel,
  color,
  fontSize,
}) => {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (text.trim()) {
        console.log('TextInput onComplete:', text);
        onComplete(text);
      } else {
        onCancel();
      }
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  const handleBlur = () => {
    if (text.trim()) {
      console.log('TextInput onComplete (blur):', text);
      onComplete(text);
    } else {
      onCancel();
    }
  };

  return (
    createPortal(
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => { setText(e.target.value); console.log('TextInput onChange:', e.target.value); }}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className="bg-transparent border-none outline-none"
        style={{
          position: 'fixed',
          left: position.x,
          top: position.y - fontSize,
          color: color,
          fontSize: `${fontSize}px`,
          fontFamily: 'Arial, sans-serif',
          zIndex: 9999,
          pointerEvents: 'auto',
        }}
        placeholder="Type here..."
      />,
      document.body
    )
  );
};