/**
 * useGestureClassifier — Hook that translates landmarks into gestures
 * and dispatches actions to the canvas store.
 */

import { useRef, useCallback } from 'react';
import { GestureClassifier } from '../engine/gestureClassifier';
import { GestureType } from '../types/gestures';
import type { NormalizedLandmark } from '../types/gestures';
import { useCanvasStore } from '../store/canvasStore';
import { useSettingsStore } from '../store/settingsStore';

interface UseGestureClassifierReturn {
  processLandmarks: (landmarks: NormalizedLandmark[]) => void;
  handleNoHand: () => void;
  currentGesture: React.MutableRefObject<GestureType>;
  cursorPosition: React.MutableRefObject<{ x: number; y: number } | null>;
}

export function useGestureClassifier(
  canvasWidth: number,
  canvasHeight: number,
): UseGestureClassifierReturn {
  const classifierRef = useRef<GestureClassifier>(new GestureClassifier());
  const currentGesture = useRef<GestureType>(GestureType.NONE);
  const cursorPosition = useRef<{ x: number; y: number } | null>(null);
  const noHandTimer = useRef<number>(0);
  const lastGestureRef = useRef<GestureType>(GestureType.NONE);
  
  const processLandmarks = useCallback((landmarks: NormalizedLandmark[]) => {
    noHandTimer.current = 0;
    
    const settings = useSettingsStore.getState();
    const dominantHand = settings.dominantHand;
    
    // Update classifier thresholds from settings
    classifierRef.current.updateThresholds({
      minConfidence: settings.sensitivity,
      dwellDuration: settings.dwellDuration,
    });
    
    const result = classifierRef.current.classify(landmarks);
    currentGesture.current = result.type;
    
    const store = useCanvasStore.getState();
    
    if (result.position) {
      // Mirror x for selfie view and map to canvas coordinates
      let x = result.position.x;
      if (dominantHand === 'right') {
        x = 1 - x; // Mirror for natural drawing
      }
      const canvasX = x * canvasWidth;
      const canvasY = result.position.y * canvasHeight;
      cursorPosition.current = { x: canvasX, y: canvasY };
      
      switch (result.type) {
        case GestureType.DRAW:
          if (store.isPaused) {
            store.setPaused(false);
          }
          if (store.activeTool !== 'draw') {
            store.setTool('draw');
          }
          if (!store.isDrawing) {
            store.startStroke(canvasX, canvasY);
          } else {
            store.addPoint(canvasX, canvasY);
          }
          break;
          
        case GestureType.ERASE:
          if (store.isPaused) {
            store.setPaused(false);
          }
          if (store.activeTool !== 'erase') {
            store.setTool('erase');
          }
          if (!store.isDrawing) {
            store.startStroke(canvasX, canvasY);
          } else {
            store.addPoint(canvasX, canvasY);
          }
          break;
          
        case GestureType.UNDO:
          if (lastGestureRef.current !== GestureType.UNDO) {
            store.endStroke();
            store.undo();
          }
          break;
          
        case GestureType.REDO:
          if (lastGestureRef.current !== GestureType.REDO) {
            store.endStroke();
            store.redo();
          }
          break;
          
        case GestureType.WIPE:
          if (lastGestureRef.current !== GestureType.WIPE) {
            store.endStroke();
            store.wipeCanvas();
          }
          break;
          
        case GestureType.PAUSE:
          store.setPaused(true);
          if (store.isDrawing) {
            store.endStroke();
          }
          break;
          
        default:
          // No drawing gesture — finish current stroke if any
          if (store.isDrawing) {
            store.endStroke();
          }
          if ((result.type as string) !== GestureType.PAUSE) {
            store.setPaused(false);
          }
          break;
      }
    } else {
      // No position — end stroke
      if (store.isDrawing) {
        store.endStroke();
      }
      cursorPosition.current = null;
    }
    
    lastGestureRef.current = result.type;
  }, [canvasWidth, canvasHeight]);
  
  const handleNoHand = useCallback(() => {
    noHandTimer.current++;
    currentGesture.current = GestureType.NONE;
    cursorPosition.current = null;
    
    // End current stroke gracefully
    const store = useCanvasStore.getState();
    if (store.isDrawing) {
      store.endStroke();
    }
  }, []);
  
  return {
    processLandmarks,
    handleNoHand,
    currentGesture,
    cursorPosition,
  };
}
