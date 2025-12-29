import React, { createContext, useContext, useState } from "react";

type DraggedFileContextType = {
  draggedFile: File | null;
  setDraggedFile: (file: File) => void;
  getDraggedFile: () => File | null;
  clearDraggedFile: () => void;
};

const DraggedFileContext = createContext<DraggedFileContextType | undefined>(undefined);

export const DraggedFileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [draggedFile, setDraggedFileState] = useState<File | null>(null);

  const setDraggedFile = (file: File) => setDraggedFileState(file);
  const getDraggedFile = () => draggedFile;
  const clearDraggedFile = () => setDraggedFileState(null);

  return (
    <DraggedFileContext.Provider
      value={{ draggedFile, setDraggedFile, getDraggedFile, clearDraggedFile }}
    >
      {children}
    </DraggedFileContext.Provider>
  );
};

export const useDraggedFile = () => {
  const context = useContext(DraggedFileContext);
  if (!context) {
    throw new Error("useDraggedFile must be used inside a DraggedFileProvider");
  }
  return context;
};
