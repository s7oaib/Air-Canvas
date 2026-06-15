/**
 * SettingsPanel — Side drawer for user preferences.
 */

import React from 'react';
import { useSettingsStore } from '../store/settingsStore';

export const SettingsPanel: React.FC = () => {
  const settingsOpen = useSettingsStore((s) => s.settingsOpen);
  const sensitivity = useSettingsStore((s) => s.sensitivity);
  const dwellDuration = useSettingsStore((s) => s.dwellDuration);
  const dominantHand = useSettingsStore((s) => s.dominantHand);
  const highContrast = useSettingsStore((s) => s.highContrast);
  const showCameraFeed = useSettingsStore((s) => s.showCameraFeed);
  const showLandmarks = useSettingsStore((s) => s.showLandmarks);

  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);
  const setSensitivity = useSettingsStore((s) => s.setSensitivity);
  const setDwellDuration = useSettingsStore((s) => s.setDwellDuration);
  const setDominantHand = useSettingsStore((s) => s.setDominantHand);
  const setHighContrast = useSettingsStore((s) => s.setHighContrast);
  const setShowCameraFeed = useSettingsStore((s) => s.setShowCameraFeed);
  const setShowLandmarks = useSettingsStore((s) => s.setShowLandmarks);
  const clearAllData = useSettingsStore((s) => s.clearAllData);

  if (!settingsOpen) return null;

  const handleClearData = () => {
    if (window.confirm('This will delete all saved canvases and reset settings. Continue?')) {
      clearAllData();
      setSettingsOpen(false);
    }
  };

  return (
    <>
      <div
        className="settings-overlay"
        onClick={() => setSettingsOpen(false)}
        id="settings-overlay"
      />
      <div
        className="settings-panel"
        role="dialog"
        aria-label="Settings"
        aria-modal="true"
        id="settings-panel"
      >
        <div className="settings-header">
          <h2>⚙️ Settings</h2>
          <button
            className="settings-close"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings"
            id="btn-close-settings"
          >
            ✕
          </button>
        </div>

        {/* Gesture Settings */}
        <div className="settings-group">
          <span className="settings-group-title">Gesture Settings</span>

          <div className="settings-row">
            <div>
              <label htmlFor="sensitivity-slider">Sensitivity</label>
              <div className="hint">{Math.round(sensitivity * 100)}% confidence</div>
            </div>
            <input
              type="range"
              className="settings-slider"
              id="sensitivity-slider"
              min={0.6}
              max={0.95}
              step={0.05}
              value={sensitivity}
              onChange={(e) => setSensitivity(Number(e.target.value))}
              aria-label={`Gesture sensitivity: ${Math.round(sensitivity * 100)}%`}
            />
          </div>

          <div className="settings-row">
            <div>
              <label htmlFor="dwell-slider">Dwell Duration</label>
              <div className="hint">{dwellDuration}ms hold time</div>
            </div>
            <input
              type="range"
              className="settings-slider"
              id="dwell-slider"
              min={400}
              max={2000}
              step={100}
              value={dwellDuration}
              onChange={(e) => setDwellDuration(Number(e.target.value))}
              aria-label={`Dwell duration: ${dwellDuration}ms`}
            />
          </div>

          <div className="settings-row">
            <label>Dominant Hand</label>
            <div className="hand-select">
              <button
                className={dominantHand === 'left' ? 'active' : ''}
                onClick={() => setDominantHand('left')}
                id="btn-hand-left"
              >
                🤚 Left
              </button>
              <button
                className={dominantHand === 'right' ? 'active' : ''}
                onClick={() => setDominantHand('right')}
                id="btn-hand-right"
              >
                Right 🤚
              </button>
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="settings-group">
          <span className="settings-group-title">Display</span>

          <div className="settings-row">
            <label>High Contrast Mode</label>
            <div
              className={`toggle-switch ${highContrast ? 'active' : ''}`}
              onClick={() => setHighContrast(!highContrast)}
              role="switch"
              aria-checked={highContrast}
              aria-label="Toggle high contrast mode"
              tabIndex={0}
              id="toggle-contrast"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setHighContrast(!highContrast); }}
            />
          </div>

          <div className="settings-row">
            <label>Show Camera Feed</label>
            <div
              className={`toggle-switch ${showCameraFeed ? 'active' : ''}`}
              onClick={() => setShowCameraFeed(!showCameraFeed)}
              role="switch"
              aria-checked={showCameraFeed}
              aria-label="Toggle camera feed visibility"
              tabIndex={0}
              id="toggle-camera"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setShowCameraFeed(!showCameraFeed); }}
            />
          </div>

          <div className="settings-row">
            <label>Show Hand Landmarks</label>
            <div
              className={`toggle-switch ${showLandmarks ? 'active' : ''}`}
              onClick={() => setShowLandmarks(!showLandmarks)}
              role="switch"
              aria-checked={showLandmarks}
              aria-label="Toggle hand landmarks overlay"
              tabIndex={0}
              id="toggle-landmarks"
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setShowLandmarks(!showLandmarks); }}
            />
          </div>
        </div>

        {/* Data Management */}
        <div className="settings-group">
          <span className="settings-group-title">Data</span>
          <button
            className="btn-danger"
            onClick={handleClearData}
            id="btn-clear-data"
          >
            🗑️ Clear All My Data
          </button>
          <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', lineHeight: 1.4 }}>
            Deletes all saved canvases and resets settings. This action cannot be undone.
          </p>
        </div>

        {/* Privacy */}
        <div className="settings-group" style={{ marginTop: 'auto', paddingTop: 'var(--space-xl)' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', lineHeight: 1.5 }}>
            <p>🔒 <strong>Privacy</strong>: All processing happens on your device. Your camera data never leaves the browser.</p>
          </div>
        </div>
      </div>
    </>
  );
};
