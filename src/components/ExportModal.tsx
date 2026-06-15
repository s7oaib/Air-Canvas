/**
 * ExportModal — PNG export dialog with preview and resolution options.
 */

import React, { useState, useMemo } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { exportCanvasPNG, generatePreviewDataURL } from '../utils/exportPNG';

export const ExportModal: React.FC = () => {
  const showExportModal = useCanvasStore((s) => s.showExportModal);
  const setShowExportModal = useCanvasStore((s) => s.setShowExportModal);
  const strokes = useCanvasStore((s) => s.strokes);
  const [retina, setRetina] = useState(false);
  const [exporting, setExporting] = useState(false);

  const preview = useMemo(() => {
    if (!showExportModal) return '';
    return generatePreviewDataURL(strokes, window.innerWidth, window.innerHeight);
  }, [showExportModal, strokes]);

  if (!showExportModal) return null;

  const handleExport = () => {
    setExporting(true);
    requestAnimationFrame(() => {
      exportCanvasPNG(strokes, window.innerWidth, window.innerHeight, {
        retina,
        backgroundColor: '#0a0a0f',
      });
      setTimeout(() => {
        setExporting(false);
        setShowExportModal(false);
      }, 500);
    });
  };

  return (
    <div
      className="export-overlay"
      onClick={() => setShowExportModal(false)}
      id="export-overlay"
    >
      <div
        className="export-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Export canvas"
        aria-modal="true"
        id="export-modal"
      >
        <h2>💾 Export Canvas</h2>

        <div className="export-preview">
          {preview ? (
            <img src={preview} alt="Canvas preview" />
          ) : (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'var(--text-tertiary)',
            }}>
              Empty canvas
            </div>
          )}
        </div>

        <div className="export-options">
          <label
            className={`export-option ${!retina ? 'active' : ''}`}
            onClick={() => setRetina(false)}
          >
            <input
              type="radio"
              name="resolution"
              checked={!retina}
              onChange={() => setRetina(false)}
            />
            <div>
              <div style={{ fontWeight: 600 }}>Standard (1×)</div>
              <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                {window.innerWidth} × {window.innerHeight}px
              </div>
            </div>
          </label>

          <label
            className={`export-option ${retina ? 'active' : ''}`}
            onClick={() => setRetina(true)}
          >
            <input
              type="radio"
              name="resolution"
              checked={retina}
              onChange={() => setRetina(true)}
            />
            <div>
              <div style={{ fontWeight: 600 }}>Retina (2×)</div>
              <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                {window.innerWidth * 2} × {window.innerHeight * 2}px
              </div>
            </div>
          </label>
        </div>

        <div className="export-actions">
          <button
            className="btn-primary"
            onClick={handleExport}
            disabled={exporting || strokes.length === 0}
            id="btn-download-png"
          >
            {exporting ? '⏳ Exporting...' : '⬇️ Download PNG'}
          </button>
          <button
            className="btn-secondary"
            onClick={() => setShowExportModal(false)}
            id="btn-cancel-export"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
