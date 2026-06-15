// Gesture types for Air Canvas

/** All recognized gesture types */
export const GestureType = {
  NONE: 'none',
  DRAW: 'draw',
  ERASE: 'erase',
  PINCH: 'pinch',
  WIPE: 'wipe',
  UNDO: 'undo',
  REDO: 'redo',
  PAUSE: 'pause',
  CONFIRM: 'confirm',
  PAN: 'pan',
} as const;

export type GestureType = (typeof GestureType)[keyof typeof GestureType];

export interface GestureResult {
  type: GestureType;
  confidence: number;
  position: { x: number; y: number } | null;
  /** Normalized landmark positions (0-1 range) */
  landmarks: NormalizedLandmark[] | null;
}

export interface NormalizedLandmark {
  x: number;
  y: number;
  z: number;
}

/** MediaPipe hand landmark indices */
export const LandmarkIndex = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
} as const;

export type LandmarkIndex = (typeof LandmarkIndex)[keyof typeof LandmarkIndex];

/** Thresholds for gesture detection */
export interface GestureThresholds {
  /** Minimum confidence to accept a gesture (0.6–0.95) */
  minConfidence: number;
  /** Dwell duration in ms for tool selection (400–2000) */
  dwellDuration: number;
  /** Minimum wrist velocity for wipe gesture (m/s) */
  wipeVelocityThreshold: number;
  /** Number of confirming frames for wipe hysteresis */
  wipeFrameCount: number;
  /** Finger curl threshold — distance ratio to determine if curled */
  curlThreshold: number;
  /** Pinch distance threshold (normalized) */
  pinchThreshold: number;
}

export const DEFAULT_THRESHOLDS: GestureThresholds = {
  minConfidence: 0.80,
  dwellDuration: 800,
  wipeVelocityThreshold: 0.15,
  wipeFrameCount: 3,
  curlThreshold: 0.6,
  pinchThreshold: 0.07,
};

/**
 * Standard MediaPipe hand connections — pairs of landmark indices
 * that form the hand skeleton lines.
 */
export const HAND_CONNECTIONS: ReadonlyArray<[number, number]> = [
  // Thumb
  [LandmarkIndex.WRIST, LandmarkIndex.THUMB_CMC],
  [LandmarkIndex.THUMB_CMC, LandmarkIndex.THUMB_MCP],
  [LandmarkIndex.THUMB_MCP, LandmarkIndex.THUMB_IP],
  [LandmarkIndex.THUMB_IP, LandmarkIndex.THUMB_TIP],
  // Index finger
  [LandmarkIndex.WRIST, LandmarkIndex.INDEX_MCP],
  [LandmarkIndex.INDEX_MCP, LandmarkIndex.INDEX_PIP],
  [LandmarkIndex.INDEX_PIP, LandmarkIndex.INDEX_DIP],
  [LandmarkIndex.INDEX_DIP, LandmarkIndex.INDEX_TIP],
  // Middle finger
  [LandmarkIndex.WRIST, LandmarkIndex.MIDDLE_MCP],
  [LandmarkIndex.MIDDLE_MCP, LandmarkIndex.MIDDLE_PIP],
  [LandmarkIndex.MIDDLE_PIP, LandmarkIndex.MIDDLE_DIP],
  [LandmarkIndex.MIDDLE_DIP, LandmarkIndex.MIDDLE_TIP],
  // Ring finger
  [LandmarkIndex.WRIST, LandmarkIndex.RING_MCP],
  [LandmarkIndex.RING_MCP, LandmarkIndex.RING_PIP],
  [LandmarkIndex.RING_PIP, LandmarkIndex.RING_DIP],
  [LandmarkIndex.RING_DIP, LandmarkIndex.RING_TIP],
  // Pinky
  [LandmarkIndex.WRIST, LandmarkIndex.PINKY_MCP],
  [LandmarkIndex.PINKY_MCP, LandmarkIndex.PINKY_PIP],
  [LandmarkIndex.PINKY_PIP, LandmarkIndex.PINKY_DIP],
  [LandmarkIndex.PINKY_DIP, LandmarkIndex.PINKY_TIP],
  // Palm base connections
  [LandmarkIndex.INDEX_MCP, LandmarkIndex.MIDDLE_MCP],
  [LandmarkIndex.MIDDLE_MCP, LandmarkIndex.RING_MCP],
  [LandmarkIndex.RING_MCP, LandmarkIndex.PINKY_MCP],
];

