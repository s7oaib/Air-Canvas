/**
 * PermissionScreen — Landing screen for camera permission request.
 * Shows branding, privacy info, and camera/mouse-only options.
 */

import React from 'react';

interface PermissionScreenProps {
  onAllowCamera: () => void;
  onUseMouseOnly: () => void;
  onBackToLanding: () => void;
  error?: string | null;
}

export const PermissionScreen: React.FC<PermissionScreenProps> = ({
  onAllowCamera,
  onUseMouseOnly,
  onBackToLanding,
  error,
}) => {
  return (
    <div className="permission-screen" id="permission-screen">
      <div className="permission-orb permission-orb-one" aria-hidden="true" />
      <div className="permission-orb permission-orb-two" aria-hidden="true" />

      <div className="permission-layout">
        <div className="permission-intro">
          <span className="permission-kicker"><i /> Workshop entry</span>
          <div className="permission-logo">
            <div className="logo-icon" aria-hidden="true">
              <svg viewBox="0 0 64 64" role="img">
                <path d="M10 43c9-22 18-27 25-22 6 4 3 14 11 14 4 0 7-3 9-8" />
                <circle cx="10" cy="43" r="3" />
              </svg>
            </div>
            <div><h1>Air <em>Canvas</em></h1><span>Gesture-powered creative space</span></div>
          </div>
          <h2>Your hand is the <em>brush.</em></h2>
          <p className="permission-description">Draw, sketch, and create in the air using your camera. No stylus, no touchscreen, no setup beyond one simple choice.</p>
          <div className="permission-highlights"><span><b>01</b> Camera or mouse</span><span><b>02</b> Nothing is uploaded</span></div>
        </div>

        <div className="permission-card">
          <div className="permission-card-art" aria-hidden="true">
            <svg viewBox="0 0 520 180"><path d="M15 136 C 80 62, 124 156, 195 95 S 310 38, 370 104 S 448 91, 505 25" /></svg>
            <span className="permission-art-dot" />
          </div>
          <div className="permission-card-copy"><span className="permission-card-label">Choose your input</span><h3>How would you like to draw?</h3><p>Camera tracking feels natural. Mouse mode gives you the same canvas without camera access.</p></div>
          <div className="permission-actions">
            <button className="btn-primary" onClick={onAllowCamera} id="btn-allow-camera" aria-label="Allow camera access to use hand gesture drawing"><span aria-hidden="true">◉</span><span><strong>Allow camera access</strong><small>Draw with your hand gestures</small></span><b aria-hidden="true">→</b></button>
            <button className="btn-secondary" onClick={onUseMouseOnly} id="btn-mouse-only" aria-label="Use mouse or touch input instead of camera gestures"><span aria-hidden="true">⌁</span><span><strong>Use mouse instead</strong><small>Trackpad and touch work too</small></span><b aria-hidden="true">→</b></button>
            {error && <p className="permission-error">{error}</p>}
          </div>
          <div className="permission-privacy"><span className="lock-icon" aria-hidden="true">✦</span><span><strong>Private by design</strong>Your video never leaves this device.</span></div>
        </div>
      </div>

      <button className="permission-back" onClick={onBackToLanding} aria-label="Back to Air Canvas landing page">
        <span aria-hidden="true">←</span> Back to Air Canvas
      </button>
    </div>
  );
};
