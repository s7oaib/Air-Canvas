/**
 * Gesture detection rules for Air Canvas.
 * Uses MediaPipe 21-landmark hand model to classify gestures.
 */

import type { NormalizedLandmark } from '../types/gestures';
import { LandmarkIndex } from '../types/gestures';

/** Calculate Euclidean distance between two landmarks */
export function distance(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.sqrt(
    (a.x - b.x) ** 2 +
    (a.y - b.y) ** 2 +
    (a.z - b.z) ** 2
  );
}

/** Calculate 2D distance (ignoring z) */
export function distance2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/**
 * Check if a finger is extended.
 */
export function isFingerExtended(
  landmarks: NormalizedLandmark[],
  tipIdx: number,
  pipIdx: number,
  mcpIdx: number,
): boolean {
  const tip = landmarks[tipIdx];
  const pip = landmarks[pipIdx];
  const mcp = landmarks[mcpIdx];

  const tipToMcp = distance(tip, mcp);
  const pipToMcp = distance(pip, mcp);

  // Golden ratio check: straight fingers have a TIP-to-MCP distance of ~2.0x to 2.4x the first joint length.
  // Curled fingers fold back so the ratio drops below 1.0x.
  // A threshold of 1.3x is extremely responsive, reliable, and perfectly ignores semi-curled resting fingers.
  return tipToMcp > pipToMcp * 1.3;
}

/** Check if thumb is extended */
export function isThumbExtended(landmarks: NormalizedLandmark[]): boolean {
  const thumbTip = landmarks[LandmarkIndex.THUMB_TIP];
  const thumbIp = landmarks[LandmarkIndex.THUMB_IP];
  const thumbMcp = landmarks[LandmarkIndex.THUMB_MCP];
  const indexMcp = landmarks[LandmarkIndex.INDEX_MCP];
  
  const tipToIndex = distance2D(thumbTip, indexMcp);
  const mcpToIndex = distance2D(thumbMcp, indexMcp);
  
  return tipToIndex > mcpToIndex * 0.8 && 
         distance2D(thumbTip, thumbIp) > distance2D(thumbIp, thumbMcp) * 0.5;
}

/** Check if index finger is extended */
export function isIndexExtended(landmarks: NormalizedLandmark[]): boolean {
  return isFingerExtended(
    landmarks,
    LandmarkIndex.INDEX_TIP,
    LandmarkIndex.INDEX_PIP,
    LandmarkIndex.INDEX_MCP,
  );
}

/** Check if middle finger is extended */
export function isMiddleExtended(landmarks: NormalizedLandmark[]): boolean {
  return isFingerExtended(
    landmarks,
    LandmarkIndex.MIDDLE_TIP,
    LandmarkIndex.MIDDLE_PIP,
    LandmarkIndex.MIDDLE_MCP,
  );
}

/** Check if ring finger is extended */
export function isRingExtended(landmarks: NormalizedLandmark[]): boolean {
  return isFingerExtended(
    landmarks,
    LandmarkIndex.RING_TIP,
    LandmarkIndex.RING_PIP,
    LandmarkIndex.RING_MCP,
  );
}

/** Check if pinky finger is extended */
export function isPinkyExtended(landmarks: NormalizedLandmark[]): boolean {
  return isFingerExtended(
    landmarks,
    LandmarkIndex.PINKY_TIP,
    LandmarkIndex.PINKY_PIP,
    LandmarkIndex.PINKY_MCP,
  );
}

/** Count number of extended fingers */
export function countExtendedFingers(landmarks: NormalizedLandmark[]): number {
  let count = 0;
  if (isThumbExtended(landmarks)) count++;
  if (isIndexExtended(landmarks)) count++;
  if (isMiddleExtended(landmarks)) count++;
  if (isRingExtended(landmarks)) count++;
  if (isPinkyExtended(landmarks)) count++;
  return count;
}

/** Check pinch gesture (thumb tip close to index tip) */
export function isPinching(landmarks: NormalizedLandmark[], threshold: number = 0.07): boolean {
  const thumbTip = landmarks[LandmarkIndex.THUMB_TIP];
  const indexTip = landmarks[LandmarkIndex.INDEX_TIP];
  return distance2D(thumbTip, indexTip) < threshold;
}

/** Get the index finger tip position (normalized 0-1) */
export function getIndexTipPosition(landmarks: NormalizedLandmark[]): { x: number; y: number } {
  return {
    x: landmarks[LandmarkIndex.INDEX_TIP].x,
    y: landmarks[LandmarkIndex.INDEX_TIP].y,
  };
}

/** Get wrist position for velocity calculations */
export function getWristPosition(landmarks: NormalizedLandmark[]): { x: number; y: number } {
  return {
    x: landmarks[LandmarkIndex.WRIST].x,
    y: landmarks[LandmarkIndex.WRIST].y,
  };
}

/** Check if all fingers are in a fist (all curled) */
export function isFist(landmarks: NormalizedLandmark[]): boolean {
  return countExtendedFingers(landmarks) <= 1 && !isIndexExtended(landmarks);
}

/** Check if hand is open (all 5 fingers extended) */
export function isOpenPalm(landmarks: NormalizedLandmark[]): boolean {
  return countExtendedFingers(landmarks) >= 4;
}
