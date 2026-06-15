// Canvas and drawing types for Air Canvas

export interface Point {
  x: number;
  y: number;
  pressure?: number;
  timestamp?: number;
}

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  width: number;
  tool: ToolType;
  timestamp: number;
}

export type ToolType = 'draw' | 'erase';

export interface CanvasSize {
  width: number;
  height: number;
}

export type ActionType = 
  | { type: 'stroke'; stroke: Stroke }
  | { type: 'wipe'; strokes: Stroke[] }
  | { type: 'erase'; stroke: Stroke };

/** Preset color palette */
export const COLOR_PALETTE: string[] = [
  '#FF6B6B', // Coral Red
  '#4ECDC4', // Teal
  '#45B7D1', // Sky Blue
  '#96CEB4', // Sage Green
  '#FFEAA7', // Soft Yellow
  '#DDA0DD', // Plum
  '#98D8C8', // Mint
  '#F7DC6F', // Gold
  '#BB8FCE', // Lavender
  '#85C1E9', // Light Blue
];

/** Brush size presets */
export const BRUSH_PRESETS = [
  { label: 'Thin', size: 3 },
  { label: 'Medium', size: 8 },
  { label: 'Thick', size: 18 },
] as const;

export const MIN_BRUSH_SIZE = 1;
export const MAX_BRUSH_SIZE = 50;
export const MAX_UNDO_STACK = 50;
