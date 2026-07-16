/**
 * Toolbar — Color palette, brush size, and tool controls.
 * Glassmorphism panel with ARIA labels and keyboard shortcuts.
 */

import React from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { useSettingsStore } from '../store/settingsStore';
import { COLOR_PALETTE, BRUSH_PRESETS, MIN_BRUSH_SIZE, MAX_BRUSH_SIZE } from '../types/canvas';

interface ToolbarProps {
  onBackToLanding: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onBackToLanding }) => {
  const activeTool = useCanvasStore((s) => s.activeTool);
  const activeColor = useCanvasStore((s) => s.activeColor);
  const brushWidth = useCanvasStore((s) => s.brushWidth);
  const undoStack = useCanvasStore((s) => s.undoStack);
  const redoStack = useCanvasStore((s) => s.redoStack);

  const setTool = useCanvasStore((s) => s.setTool);
  const setColor = useCanvasStore((s) => s.setColor);
  const setBrushWidth = useCanvasStore((s) => s.setBrushWidth);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);
  const wipeCanvas = useCanvasStore((s) => s.wipeCanvas);
  const setShowExportModal = useCanvasStore((s) => s.setShowExportModal);
  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);

  return (
    <div className="toolbar glass-panel" id="toolbar" role="toolbar" aria-label="Drawing tools">
      <button
        className="workshop-back-btn"
        onClick={onBackToLanding}
        aria-label="Back to Air Canvas landing page"
        id="btn-back-to-landing"
      >
        <span aria-hidden="true">←</span> Back
      </button>

      {/* Drawing Tools */}
      <div className="toolbar-section">
        <span className="toolbar-section-label">Tools</span>
        <div className="toolbar-row">
          <button
            className={`tool-btn ${activeTool === 'draw' ? 'active' : ''}`}
            onClick={() => setTool('draw')}
            aria-label="Draw tool — index finger gesture"
            aria-pressed={activeTool === 'draw'}
            id="btn-tool-draw"
          >
            ✏️
            <span className="tooltip">☝️ Draw</span>
          </button>
          <button
            className={`tool-btn ${activeTool === 'erase' ? 'active' : ''}`}
            onClick={() => setTool('erase')}
            aria-label="Eraser tool — two fingers gesture"
            aria-pressed={activeTool === 'erase'}
            id="btn-tool-erase"
          >
            🧹
            <span className="tooltip">✌️ Erase</span>
          </button>
        </div>
      </div>

      <div className="toolbar-divider" />

      {/* Color Palette */}
      <div className="toolbar-section">
        <span className="toolbar-section-label">Color</span>
        <div className="color-palette" role="radiogroup" aria-label="Color palette">
          {COLOR_PALETTE.map((color) => (
            <button
              key={color}
              className={`color-swatch ${activeColor === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => setColor(color)}
              aria-label={`Select color ${color}`}
              aria-pressed={activeColor === color}
              role="radio"
              aria-checked={activeColor === color}
              id={`color-${color.replace('#', '')}`}
            />
          ))}
        </div>
        <div className="color-picker-wrapper">
          <input
            type="color"
            className="color-picker-input"
            value={activeColor}
            onChange={(e) => setColor(e.target.value)}
            aria-label="Custom color picker"
            id="color-picker"
          />
          <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
            {activeColor}
          </span>
        </div>
      </div>

      <div className="toolbar-divider" />

      {/* Brush Size */}
      <div className="toolbar-section">
        <span className="toolbar-section-label">Brush</span>
        <div className="brush-presets">
          {BRUSH_PRESETS.map((preset) => (
            <button
              key={preset.label}
              className={`brush-preset ${brushWidth === preset.size ? 'active' : ''}`}
              onClick={() => setBrushWidth(preset.size)}
              aria-label={`${preset.label} brush — ${preset.size}px`}
              aria-pressed={brushWidth === preset.size}
              id={`brush-${preset.label.toLowerCase()}`}
            >
              <div
                className="brush-dot"
                style={{
                  width: Math.min(preset.size, 20),
                  height: Math.min(preset.size, 20),
                }}
              />
            </button>
          ))}
        </div>
        <input
          type="range"
          className="brush-slider"
          min={MIN_BRUSH_SIZE}
          max={MAX_BRUSH_SIZE}
          value={brushWidth}
          onChange={(e) => setBrushWidth(Number(e.target.value))}
          aria-label={`Brush size: ${brushWidth}px`}
          id="brush-slider"
        />
        <div className="brush-size-label">{brushWidth}px</div>
      </div>

      <div className="toolbar-divider" />

      {/* Actions */}
      <div className="toolbar-section">
        <span className="toolbar-section-label">Actions</span>
        <div className="toolbar-row">
          <button
            className="tool-btn"
            onClick={undo}
            disabled={undoStack.length === 0}
            aria-label="Undo last action (Ctrl+Z)"
            id="btn-undo"
            style={{ opacity: undoStack.length === 0 ? 0.3 : 1 }}
          >
            ↩️
            <span className="tooltip">Undo (Ctrl+Z)</span>
          </button>
          <button
            className="tool-btn"
            onClick={redo}
            disabled={redoStack.length === 0}
            aria-label="Redo last action (Ctrl+Y)"
            id="btn-redo"
            style={{ opacity: redoStack.length === 0 ? 0.3 : 1 }}
          >
            ↪️
            <span className="tooltip">Redo (Ctrl+Y)</span>
          </button>
        </div>
        <div className="toolbar-row">
          <button
            className="tool-btn danger"
            onClick={wipeCanvas}
            aria-label="Clear canvas — open palm swipe gesture"
            id="btn-wipe"
          >
            🗑️
            <span className="tooltip">🖐️ Clear All</span>
          </button>
          <button
            className="tool-btn"
            onClick={() => setShowExportModal(true)}
            aria-label="Export canvas as PNG"
            id="btn-export"
          >
            💾
            <span className="tooltip">Export PNG</span>
          </button>
        </div>
        <button
          className="tool-btn"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings panel"
          id="btn-settings"
          style={{ width: '100%' }}
        >
          ⚙️
          <span className="tooltip">Settings</span>
        </button>
      </div>
    </div>
  );
};
