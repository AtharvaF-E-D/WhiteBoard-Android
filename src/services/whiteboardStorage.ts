// services/whiteboardStorage.ts
import { SavedWhiteboard, WhiteboardSaveData } from '../types/whiteboard';

const STORAGE_KEY = 'savedWhiteboards';

export const saveWhiteboard = (whiteboard: WhiteboardSaveData): string => {
  const id = Date.now().toString();
  const createdAt = new Date().toISOString();
  const lastModified = new Date().toISOString();

  const savedWhiteboard: SavedWhiteboard = {
    id,
    createdAt,
    lastModified,
    ...whiteboard
  };

  const existing = getSavedWhiteboards();
  const updated = [...existing, savedWhiteboard];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  return id;
};

export const getSavedWhiteboards = (): SavedWhiteboard[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading saved whiteboards:', error);
    return [];
  }
};

export const getWhiteboardById = (id: string): SavedWhiteboard | null => {
  const whiteboards = getSavedWhiteboards();
  return whiteboards.find(w => w.id === id) || null;
};

export const updateWhiteboard = (id: string, whiteboard: WhiteboardSaveData): boolean => {
  const whiteboards = getSavedWhiteboards();
  const index = whiteboards.findIndex(w => w.id === id);

  if (index === -1) return false;

  whiteboards[index] = {
    ...whiteboards[index],
    ...whiteboard,
    lastModified: new Date().toISOString()
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(whiteboards));
  return true;
};

export const deleteWhiteboard = (id: string): boolean => {
  const whiteboards = getSavedWhiteboards();
  const filtered = whiteboards.filter(w => w.id !== id);

  if (filtered.length === whiteboards.length) return false;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
};