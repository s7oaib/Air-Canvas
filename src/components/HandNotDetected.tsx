/**
 * HandNotDetected — Soft warning banner when no hand is visible.
 */

import React from 'react';

interface HandNotDetectedProps {
  visible: boolean;
  isLoading: boolean;
}

export const HandNotDetected: React.FC<HandNotDetectedProps> = ({ visible, isLoading }) => {
  if (isLoading) {
    return (
      <div
        className={`hand-banner glass-panel visible`}
        id="hand-banner"
        role="status"
        aria-live="polite"
      >
        <div className="loading-spinner" aria-hidden="true" />
        <div className="banner-text">
          <strong>Loading hand tracking model...</strong>
          <br />
          This may take a moment on first visit.
        </div>
      </div>
    );
  }

  return (
    <div
      className={`hand-banner glass-panel ${visible ? 'visible' : ''}`}
      id="hand-banner"
      role="status"
      aria-live="polite"
    >
      <span className="banner-icon" aria-hidden="true">👋</span>
      <div className="banner-text">
        <strong>Hand not visible</strong> — adjust lighting or move closer to the camera.
      </div>
    </div>
  );
};
