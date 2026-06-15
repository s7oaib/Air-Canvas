/**
 * GestureIndicator — Shows current gesture status badge.
 */

import React from 'react';
import { GestureType } from '../types/gestures';

interface GestureIndicatorProps {
  gesture: GestureType;
  confidence?: number;
}

const GESTURE_INFO: Record<GestureType, { icon: string; label: string; className: string }> = {
  [GestureType.NONE]: { icon: '', label: '', className: '' },
  [GestureType.DRAW]: { icon: '☝️', label: 'Drawing', className: 'draw' },
  [GestureType.ERASE]: { icon: '✌️', label: 'Erasing', className: 'erase' },
  [GestureType.PINCH]: { icon: '🤙', label: 'Selecting...', className: '' },
  [GestureType.WIPE]: { icon: '🖐️', label: 'Canvas Cleared!', className: 'wipe' },
  [GestureType.UNDO]: { icon: '↩️', label: 'Undo', className: '' },
  [GestureType.REDO]: { icon: '↪️', label: 'Redo', className: '' },
  [GestureType.PAUSE]: { icon: '⏸️', label: 'Paused', className: '' },
  [GestureType.CONFIRM]: { icon: '👌', label: 'Confirmed', className: '' },
  [GestureType.PAN]: { icon: '🖐️', label: 'Move', className: '' },
};

export const GestureIndicator: React.FC<GestureIndicatorProps> = ({
  gesture,
}) => {
  const info = GESTURE_INFO[gesture];
  const visible = gesture !== GestureType.NONE;

  return (
    <div
      className={`gesture-indicator glass-panel ${info.className} ${visible ? 'visible' : ''}`}
      id="gesture-indicator"
      role="status"
      aria-live="polite"
      aria-label={visible ? `Current gesture: ${info.label}` : 'No gesture detected'}
    >
      <span className="gesture-icon" aria-hidden="true">{info.icon}</span>
      <span>{info.label}</span>
    </div>
  );
};
