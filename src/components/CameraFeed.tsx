/**
 * CameraFeed — Webcam PiP (Picture-in-Picture) overlay.
 * Shows mirrored camera feed in a small corner panel with
 * optional hand landmark skeleton overlay.
 */

import React, { useRef, useEffect, useState } from 'react';
import { HandLandmarksOverlay } from './HandLandmarksOverlay';
import type { NormalizedLandmark } from '../types/gestures';

interface CameraFeedProps {
  stream: MediaStream | null;
  visible: boolean;
  onVideoRef: (video: HTMLVideoElement | null) => void;
  landmarks: React.MutableRefObject<NormalizedLandmark[] | null>;
  showLandmarks: boolean;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({
  stream,
  visible,
  onVideoRef,
  landmarks,
  showLandmarks,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;

    video.srcObject = stream;
    video.play().catch(() => {
      // Auto-play blocked — user interaction needed
    });

    onVideoRef(video);

    return () => {
      video.srcObject = null;
      onVideoRef(null);
    };
  }, [stream, onVideoRef]);

  if (!visible || !stream) return null;

  return (
    <div
      className={`camera-pip glass-panel ${collapsed ? 'collapsed' : ''}`}
      id="camera-pip"
    >
      <button
        className="camera-toggle-btn"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? 'Expand camera feed' : 'Collapse camera feed'}
        id="btn-toggle-camera"
      >
        {collapsed ? '◻' : '▾'}
      </button>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        aria-hidden="true"
      />
      {showLandmarks && !collapsed && (
        <HandLandmarksOverlay
          landmarks={landmarks}
          width={220}
          height={165}
          mirrored={false}
        />
      )}
    </div>
  );
};
