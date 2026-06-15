/**
 * PNG Export utility for Air Canvas.
 * Renders the canvas to a PNG image for download.
 */

import type { Stroke } from '../types/canvas';
import { renderAllStrokes } from '../engine/strokeRenderer';

interface ExportOptions {
  /** Export at 2x resolution for retina displays */
  retina?: boolean;
  /** Background color (default: transparent) */
  backgroundColor?: string;
  /** Custom filename prefix */
  filenamePrefix?: string;
}

/**
 * Export the current canvas as a PNG file.
 * Creates an offscreen canvas, renders all strokes, and triggers download.
 */
export function exportCanvasPNG(
  strokes: Stroke[],
  width: number,
  height: number,
  options: ExportOptions = {}
): void {
  const { retina = false, backgroundColor, filenamePrefix = 'air-canvas' } = options;
  const scale = retina ? 2 : 1;
  
  // Create offscreen canvas for clean export (no UI overlays)
  const offscreen = document.createElement('canvas');
  offscreen.width = width * scale;
  offscreen.height = height * scale;
  
  const ctx = offscreen.getContext('2d');
  if (!ctx) {
    console.error('Air Canvas: Failed to create export canvas context');
    return;
  }
  
  // Scale for retina
  if (scale > 1) {
    ctx.scale(scale, scale);
  }
  
  // Render all strokes
  renderAllStrokes(ctx, strokes, width, height, backgroundColor);
  
  // Generate filename with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `${filenamePrefix}-${timestamp}${retina ? '@2x' : ''}.png`;
  
  // Trigger download
  offscreen.toBlob((blob) => {
    if (!blob) {
      console.error('Air Canvas: Failed to create PNG blob');
      return;
    }
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up object URL after a short delay
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, 'image/png');
}

/**
 * Generate a preview thumbnail of the canvas for the export modal.
 */
export function generatePreviewDataURL(
  strokes: Stroke[],
  width: number,
  height: number,
  backgroundColor?: string,
  maxSize: number = 300
): string {
  const scale = Math.min(maxSize / width, maxSize / height, 1);
  
  const offscreen = document.createElement('canvas');
  offscreen.width = width * scale;
  offscreen.height = height * scale;
  
  const ctx = offscreen.getContext('2d');
  if (!ctx) return '';
  
  ctx.scale(scale, scale);
  renderAllStrokes(ctx, strokes, width, height, backgroundColor || '#1a1a2e');
  
  return offscreen.toDataURL('image/png');
}
