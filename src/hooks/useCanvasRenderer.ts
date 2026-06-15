/**
 * useCanvasRenderer — Hook for requestAnimationFrame-based canvas rendering.
 * Draws all strokes + current active stroke + cursor indicator each frame.
 */

import { useEffect, useRef, useCallback } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { renderAllStrokes, drawStroke, drawCursor } from '../engine/strokeRenderer';
import { GestureType } from '../types/gestures';

interface UseCanvasRendererOptions {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  cursorPosition: React.MutableRefObject<{ x: number; y: number } | null>;
  currentGesture: React.MutableRefObject<GestureType>;
  width: number;
  height: number;
}

export function useCanvasRenderer({
  canvasRef,
  cursorPosition,
  currentGesture,
  width,
  height,
}: UseCanvasRendererOptions): void {
  const animFrameRef = useRef<number>(0);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      animFrameRef.current = requestAnimationFrame(render);
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      animFrameRef.current = requestAnimationFrame(render);
      return;
    }

    const { strokes, currentStroke, activeColor, brushWidth, activeTool } = useCanvasStore.getState();

    // Render all completed strokes
    renderAllStrokes(ctx, strokes, width, height);

    // Render current in-progress stroke
    if (currentStroke) {
      drawStroke(ctx, currentStroke);
    }

    // Draw cursor indicator
    const cursor = cursorPosition.current;
    const gesture = currentGesture.current;
    if (cursor && (gesture === GestureType.DRAW || gesture === GestureType.ERASE)) {
      drawCursor(
        ctx,
        cursor.x,
        cursor.y,
        brushWidth,
        activeColor,
        activeTool === 'erase' || gesture === GestureType.ERASE
      );
    }

    animFrameRef.current = requestAnimationFrame(render);
  }, [canvasRef, cursorPosition, currentGesture, width, height]);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [render]);
}
