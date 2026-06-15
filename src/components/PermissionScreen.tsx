/**
 * PermissionScreen — Landing screen for camera permission request.
 * Shows branding, privacy info, and camera/mouse-only options.
 */

import React from 'react';

interface PermissionScreenProps {
  onAllowCamera: () => void;
  onUseMouseOnly: () => void;
  error?: string | null;
}

export const PermissionScreen: React.FC<PermissionScreenProps> = ({
  onAllowCamera,
  onUseMouseOnly,
  error,
}) => {
  return (
    <div className="permission-screen" id="permission-screen">
      <div className="permission-logo">
        <div className="logo-icon" aria-hidden="true">🎨</div>
        <h1>Air Canvas</h1>
        <p>
          Draw, sketch, and create using just your hand gestures in front of
          your camera. No stylus, no touchscreen needed.
        </p>
      </div>

      <div className="permission-actions">
        <button
          className="btn-primary"
          onClick={onAllowCamera}
          id="btn-allow-camera"
          aria-label="Allow camera access to use hand gesture drawing"
        >
          <span aria-hidden="true">📸</span>
          Allow Camera
        </button>

        <button
          className="btn-secondary"
          onClick={onUseMouseOnly}
          id="btn-mouse-only"
          aria-label="Use mouse or touch input instead of camera gestures"
        >
          Use Mouse Only
        </button>

        {error && (
          <p style={{ color: '#FF6B6B', fontSize: '14px', marginTop: '8px' }}>
            {error}
          </p>
        )}
      </div>

      <div className="permission-privacy">
        <span className="lock-icon" aria-hidden="true">🔒</span>
        Your video never leaves your device. All processing happens locally.
      </div>
    </div>
  );
};
