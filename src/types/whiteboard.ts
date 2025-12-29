export interface Point {
  x: number;
  y: number;
}

export interface DrawingPath {
  points: Point[];
  color: string;
  width: number;
  tool: 'pen' | 'eraser';
}

export interface Shape {
  id: string;
  // type: 'circle' | 'rectangle' | 'triangle' | 'line' | 'arrow';
  type: Tool;
  startPoint: Point;
  endPoint: Point;
  color: string;
  width: number;
}

export interface TextElement {
  id: string;
  text: string;
  position: Point;
  color: string;
  fontSize: number;
  fontFamily: string;
}

export interface SavedWhiteboard {
  id: string;
  title: string;
  thumbnail: string;
  data: WhiteboardState;
  createdAt: string; // Store as ISO string for serialization
  lastModified: string; // Store as ISO string for serialization
}

export interface WhiteboardSaveData {
  title: string;
  thumbnail: string;
  data: WhiteboardState;
}

export interface MediaElement {
  id: string;
  type: 'image' | 'video' | 'file' | 'pdf' | 'text';
  title:string;
  src: string;
  position: Point;
  width: number;
  height: number;
  aspectRatio: number;
  rotation?: number; // degrees, default 0
  youtubeId?: string; // for YouTube videos
  text?: string | TextObject[]; // for text elements
  youtube_Url?: string;
}

import type { TextObject, Tool } from '../types/types';

export interface WhiteboardState {
  tool: Tool;
  color: string;
  brushSize: number;
  paths: DrawingPath[];
  shapes: Shape[];
  textElements: TextElement[];
  mediaElements: MediaElement[];
  isDrawing: boolean;
  currentPath?: DrawingPath;
  selectedElements: string[];
}