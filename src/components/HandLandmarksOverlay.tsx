/**
 * HandLandmarksOverlay — Renders hand skeleton (landmarks + connections)
 * on a canvas overlaid on top of the camera feed PiP.
 *
 * Draws colored dots on each landmark joint and gradient lines
 * connecting them to form the hand skeleton. Fingertips get
 * special highlight rings for visibility.
 */

import React, { useRef, useEffect, useCallback } from 'react';
import type { NormalizedLandmark } from '../types/gestures';
import { HAND_CONNECTIONS, LandmarkIndex } from '../types/gestures';

interface HandLandmarksOverlayProps {
  landmarks: React.MutableRefObject<NormalizedLandmark[] | null>;
  width: number;
  height: number;
  mirrored?: boolean;
}

/** Color map for each finger group */
const FINGER_COLORS: Record<string, string> = {
  thumb: '#FF6B6B',
  index: '#6C63FF',
  middle: '#00D9FF',
  ring: '#4ECDC4',
  pinky: '#FFEAA7',
  palm: '#A8A0FF',
  wrist: '#F0F0F5',
};

/** Determine which finger a landmark belongs to */
function getLandmarkColor(index: number): string {
  if (index >= LandmarkIndex.THUMB_CMC && index <= LandmarkIndex.THUMB_TIP) return FINGER_COLORS.thumb;
  if (index >= LandmarkIndex.INDEX_MCP && index <= LandmarkIndex.INDEX_TIP) return FINGER_COLORS.index;
  if (index >= LandmarkIndex.MIDDLE_MCP && index <= LandmarkIndex.MIDDLE_TIP) return FINGER_COLORS.middle;
  if (index >= LandmarkIndex.RING_MCP && index <= LandmarkIndex.RING_TIP) return FINGER_COLORS.ring;
  if (index >= LandmarkIndex.PINKY_MCP && index <= LandmarkIndex.PINKY_TIP) return FINGER_COLORS.pinky;
  return FINGER_COLORS.wrist;
}

/** Get the color for a connection line based on which finger it belongs to */
function getConnectionColor(startIdx: number, endIdx: number): string {
  // Use the color of the "further" landmark (closer to fingertip)
  return getLandmarkColor(Math.max(startIdx, endIdx));
}

/** Fingertip indices for special highlight */
const FINGERTIP_INDICES = [
  LandmarkIndex.THUMB_TIP,
  LandmarkIndex.INDEX_TIP,
  LandmarkIndex.MIDDLE_TIP,
  LandmarkIndex.RING_TIP,
  LandmarkIndex.PINKY_TIP,
];

export const HandLandmarksOverlay: React.FC<HandLandmarksOverlayProps> = ({
  landmarks,
  width,
  height,
  mirrored = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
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

    // Clear
    ctx.clearRect(0, 0, width, height);

    const lm = landmarks.current;
    if (!lm || lm.length < 21) {
      animFrameRef.current = requestAnimationFrame(render);
      return;
    }

    // Map normalized coords to canvas pixel coords
    const toPixel = (point: NormalizedLandmark) => ({
      x: mirrored ? (1 - point.x) * width : point.x * width,
      y: point.y * height,
    });

    // ─── Draw connection lines ───
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const start = toPixel(lm[startIdx]);
      const end = toPixel(lm[endIdx]);
      const color = getConnectionColor(startIdx, endIdx);

      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();
    }

    ctx.globalAlpha = 1.0;

    // ─── Draw landmark dots ───
    for (let i = 0; i < lm.length; i++) {
      const pos = toPixel(lm[i]);
      const color = getLandmarkColor(i);
      const isTip = (FINGERTIP_INDICES as number[]).includes(i);
      const isWrist = i === (LandmarkIndex.WRIST as number);
      const radius = isTip ? 5 : isWrist ? 4 : 3;

      // Outer glow for tips
      if (isTip) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius + 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      // Main dot
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      // White border ring
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    animFrameRef.current = requestAnimationFrame(render);
  }, [landmarks, width, height, mirrored]);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [render]);

  return (
    <canvas
      ref={canvasRef}
      className="landmarks-canvas"
      width={width}
      height={height}
      aria-hidden="true"
    />
  );
};
