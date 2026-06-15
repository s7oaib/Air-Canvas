/**
 * Stroke Renderer for Air Canvas.
 */

import type { Stroke, Point } from '../types/canvas';

export function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke): void {
  if (stroke.points.length < 2) return;

  ctx.save();

  if (stroke.tool === 'erase') {
    ctx.globalCompositeOperation = 'destination-out';
  } else {
    ctx.globalCompositeOperation = 'source-over';
  }

  ctx.strokeStyle = stroke.tool === 'erase' ? 'rgba(0,0,0,1)' : stroke.color;
  ctx.lineWidth = stroke.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);

  if (stroke.points.length === 2) {
    ctx.lineTo(stroke.points[1].x, stroke.points[1].y);
  } else {
    for (let i = 1; i < stroke.points.length - 1; i++) {
      const midX = (stroke.points[i].x + stroke.points[i + 1].x) / 2;
      const midY = (stroke.points[i].y + stroke.points[i + 1].y) / 2;
      ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, midX, midY);
    }

    const last = stroke.points[stroke.points.length - 1];
    const secondLast = stroke.points[stroke.points.length - 2];
    ctx.quadraticCurveTo(secondLast.x, secondLast.y, last.x, last.y);
  }

  ctx.stroke();
  ctx.restore();
}

export function renderAllStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
  height: number,
  backgroundColor?: string
): void {
  ctx.clearRect(0, 0, width, height);

  if (backgroundColor) {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  for (const stroke of strokes) {
    drawStroke(ctx, stroke);
  }
}

export function drawDot(
  ctx: CanvasRenderingContext2D,
  _point: Point,
  color: string,
  width: number,
  tool: 'draw' | 'erase'
): void {
  ctx.save();

  if (tool === 'erase') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,1)';
  } else {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = color;
  }

  ctx.beginPath();
  ctx.arc(_point.x, _point.y, width / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  brushWidth: number,
  color: string,
  isErasing: boolean
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';

  ctx.strokeStyle = isErasing ? '#ff4444' : color;
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(x, y, brushWidth / 2 + 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.fillStyle = isErasing ? '#ff4444' : color;
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
