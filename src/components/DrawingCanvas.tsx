/**
 * DrawingCanvas — Main full-screen canvas element for Air Canvas.
 * Handles mouse/touch fallback input and renders strokes via useCanvasRenderer.
 */

import React, { useRef, useEffect, useCallback, useState } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { useCanvasRenderer } from '../hooks/useCanvasRenderer';
import { GestureType } from '../types/gestures';

interface DrawingCanvasProps {
  cursorPosition: React.MutableRefObject<{ x: number; y: number } | null>;
  currentGesture: React.MutableRefObject<GestureType>;
  useMouseInput: boolean;
}

export const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  cursorPosition,
  currentGesture,
  useMouseInput,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const isMouseDown = useRef(false);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Set canvas dimensions
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    canvas.style.width = `${dimensions.width}px`;
    canvas.style.height = `${dimensions.height}px`;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
  }, [dimensions]);

  // Canvas renderer (requestAnimationFrame loop)
  useCanvasRenderer({
    canvasRef,
    cursorPosition,
    currentGesture,
    width: dimensions.width,
    height: dimensions.height,
  });

  // Mouse/Touch input handling
  const { startStroke, addPoint, endStroke } = useCanvasStore.getState();

  const getCanvasPoint = useCallback((e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    
    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }

    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  }, []);

  const handlePointerDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!useMouseInput) return;
    isMouseDown.current = true;
    const point = getCanvasPoint(e);
    startStroke(point.x, point.y);
  }, [useMouseInput, getCanvasPoint, startStroke]);

  const handlePointerMove = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!useMouseInput || !isMouseDown.current) return;
    const point = getCanvasPoint(e);
    addPoint(point.x, point.y);
    
    // Update cursor position for visual feedback
    cursorPosition.current = point;
    currentGesture.current = GestureType.DRAW;
  }, [useMouseInput, getCanvasPoint, addPoint, cursorPosition, currentGesture]);

  const handlePointerUp = useCallback(() => {
    if (!useMouseInput) return;
    isMouseDown.current = false;
    endStroke();
    currentGesture.current = GestureType.NONE;
  }, [useMouseInput, endStroke, currentGesture]);

  return (
    <canvas
      ref={canvasRef}
      className="drawing-canvas"
      id="drawing-canvas"
      aria-label="Drawing canvas — use gestures or mouse to draw"
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    />
  );
};
