/**
 * Canvas Store — Zustand state management for Air Canvas.
 */

import { create } from 'zustand';
import type { Stroke, ToolType, ActionType } from '../types/canvas';
import { COLOR_PALETTE, MAX_UNDO_STACK } from '../types/canvas';

interface CanvasState {
  strokes: Stroke[];
  currentStroke: Stroke | null;
  activeTool: ToolType;
  activeColor: string;
  brushWidth: number;
  undoStack: ActionType[];
  redoStack: ActionType[];
  isDrawing: boolean;
  isPaused: boolean;
  showExportModal: boolean;
  
  startStroke: (x: number, y: number) => void;
  addPoint: (x: number, y: number) => void;
  endStroke: () => void;
  setTool: (tool: ToolType) => void;
  setColor: (color: string) => void;
  setBrushWidth: (width: number) => void;
  undo: () => void;
  redo: () => void;
  wipeCanvas: () => void;
  setPaused: (paused: boolean) => void;
  setShowExportModal: (show: boolean) => void;
  loadFromStorage: (data: { strokes: Stroke[]; color?: string; width?: number }) => void;
  getSerializableState: () => { strokes: Stroke[]; color: string; width: number };
}

let strokeCounter = 0;

export const useCanvasStore = create<CanvasState>((set, get) => ({
  strokes: [],
  currentStroke: null,
  activeTool: 'draw',
  activeColor: COLOR_PALETTE[0],
  brushWidth: 8,
  undoStack: [],
  redoStack: [],
  isDrawing: false,
  isPaused: false,
  showExportModal: false,

  startStroke: (x: number, y: number) => {
    const { activeTool, activeColor, brushWidth, isPaused } = get();
    if (isPaused) return;
    
    const stroke: Stroke = {
      id: `stroke-${++strokeCounter}-${Date.now()}`,
      points: [{ x, y, timestamp: Date.now() }],
      color: activeColor,
      width: brushWidth,
      tool: activeTool,
      timestamp: Date.now(),
    };
    
    set({ currentStroke: stroke, isDrawing: true });
  },

  addPoint: (x: number, y: number) => {
    const { currentStroke, isPaused } = get();
    if (!currentStroke || isPaused) return;
    
    set({
      currentStroke: {
        ...currentStroke,
        points: [...currentStroke.points, { x, y, timestamp: Date.now() }],
      },
    });
  },

  endStroke: () => {
    const { currentStroke, strokes, undoStack } = get();
    if (!currentStroke) return;
    
    if (currentStroke.points.length >= 1) {
      const action: ActionType = currentStroke.tool === 'erase'
        ? { type: 'erase', stroke: currentStroke }
        : { type: 'stroke', stroke: currentStroke };
      
      const newUndoStack = [...undoStack, action];
      if (newUndoStack.length > MAX_UNDO_STACK) {
        newUndoStack.shift();
      }
      
      set({
        strokes: [...strokes, currentStroke],
        currentStroke: null,
        isDrawing: false,
        undoStack: newUndoStack,
        redoStack: [],
      });
    } else {
      set({ currentStroke: null, isDrawing: false });
    }
  },

  setTool: (tool: ToolType) => set({ activeTool: tool }),
  setColor: (color: string) => set({ activeColor: color }),
  setBrushWidth: (width: number) => set({ brushWidth: Math.max(1, Math.min(50, width)) }),

  undo: () => {
    const { undoStack, strokes, redoStack } = get();
    if (undoStack.length === 0) return;
    
    const lastAction = undoStack[undoStack.length - 1];
    const newUndoStack = undoStack.slice(0, -1);
    
    if (lastAction.type === 'stroke' || lastAction.type === 'erase') {
      const newStrokes = strokes.filter(s => s.id !== lastAction.stroke.id);
      set({
        strokes: newStrokes,
        undoStack: newUndoStack,
        redoStack: [...redoStack, lastAction],
      });
    } else if (lastAction.type === 'wipe') {
      set({
        strokes: lastAction.strokes,
        undoStack: newUndoStack,
        redoStack: [...redoStack, lastAction],
      });
    }
  },

  redo: () => {
    const { redoStack, strokes, undoStack } = get();
    if (redoStack.length === 0) return;
    
    const lastRedo = redoStack[redoStack.length - 1];
    const newRedoStack = redoStack.slice(0, -1);
    
    if (lastRedo.type === 'stroke' || lastRedo.type === 'erase') {
      set({
        strokes: [...strokes, lastRedo.stroke],
        undoStack: [...undoStack, lastRedo],
        redoStack: newRedoStack,
      });
    } else if (lastRedo.type === 'wipe') {
      set({
        strokes: [],
        undoStack: [...undoStack, lastRedo],
        redoStack: newRedoStack,
      });
    }
  },

  wipeCanvas: () => {
    const { strokes, undoStack } = get();
    if (strokes.length === 0) return;
    
    const action: ActionType = { type: 'wipe', strokes: [...strokes] };
    const newUndoStack = [...undoStack, action];
    if (newUndoStack.length > MAX_UNDO_STACK) {
      newUndoStack.shift();
    }
    
    set({
      strokes: [],
      undoStack: newUndoStack,
      redoStack: [],
    });
  },

  setPaused: (paused: boolean) => set({ isPaused: paused }),
  setShowExportModal: (show: boolean) => set({ showExportModal: show }),

  loadFromStorage: (data) => {
    set({
      strokes: data.strokes || [],
      activeColor: data.color || COLOR_PALETTE[0],
      brushWidth: data.width || 8,
    });
  },

  getSerializableState: () => {
    const { strokes, activeColor, brushWidth } = get();
    return { strokes, color: activeColor, width: brushWidth };
  },
}));
