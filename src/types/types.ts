export interface Position {
  x: number;
  y: number;
}

export interface DrawingLine {
  id: string;
  tool: string;
  points: number[];
  brushSize: number;
  color: string;
}

export interface TextObject {
  id: string;
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fontFamily?: string;
  highlightColor?: string; // deprecated: use highlightRanges instead
  highlightPadding?: number;
  highlightOpacity?: number;
  highlightRanges?: TextHighlightRange[]; // array of highlight ranges for partial highlighting
  color: string;
  type?: 'text';
  width?: number;
  height?: number;
  rotation?: number;
}

export interface TextElementData {
  id: string;
  x: number;
  y: number;
  text: string;
  fontSize: number;
  fill: string;
  width: number;
  height: number;
}

export interface ShapeObject {
  id: string;
  type:
    | 'rectangle'
    | 'circle'
    | 'triangle'
    | 'star'
    | 'hexagon'
    | 'pentagon'
    | 'trapezium'
    | 'semicircle'
    | 'round_rectangle'
    | 'parallelogram'
    | 'cylinder'
    | 'cube'
    | 'cone'
    | 'sphere'
    | 'prism';
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
  rotation?: number;
}

export interface ArrowObject {
  id: string;
  points: number[];
  color: string;
  strokeWidth: number;
}

export interface ImageObject {
  id: string;
  x: number;
  y: number;
  src: string;
  width: number;
  height: number;
}

export type Tool =
  | 'pen'
  | 'eraser'
  | 'text'
  | 'circle'
  | 'rectangle'
  | 'triangle'
  | 'line'
  | 'arrow'
  | 'star'
  | 'highlighter'
  | 'hexagon'
  | 'pentagon'
  | 'trapezium'
  | 'semicircle'
  | 'round_rectangle'
  | 'parallelogram'
  | 'cylinder'
  | 'cube'
  | 'cone'
  | 'sphere'
  | 'prism'
  | 'select'
  | 'pan';

export interface HistoryState {
  lines: DrawingLine[];
  texts: TextObject[];
  shapes: ShapeObject[];
  arrows: ArrowObject[];
  images: ImageObject[];
  TextsData: TextElementData[];
  scales?: ScaleObject[];
}

export type ScaleType =
  | 'ruler'
  | 'protractor'
  | 'compass'
  | '45 Set square'
  | '60 Set square'
  | 'thermometer'
  | 'weight'
  | 'volume'
  | 'spring'
  | 'balance'
  | 'digital'
  | 'analog'
  | 'linear'
  | 'logarithmic'
  | 'musical'
  | 'map';

export type BackgroundLineStyle = 'none' | 'horizontal' | 'vertical' | 'both';

export interface TextHighlightRange {
  start: number; // character index start
  end: number; // character index end
  color: string; // highlight color
}

export interface ScaleObject {
  id: string;
  scaleType: ScaleType;
  x: number;
  y: number;
  width: number;
  height: number;
  minValue?: number;
  maxValue?: number;
  rotation?: number;
}

export interface Mcq {
  question: string;
  options: Record<string, string>;
  answer: string;
  justification: string;
}

export interface QuizData {
  filename: string;
  mcqs: Mcq[];
}
