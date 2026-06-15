/**
 * Gesture Classifier for Air Canvas.
 */

import type { GestureResult, NormalizedLandmark, GestureThresholds } from '../types/gestures';
import { GestureType, DEFAULT_THRESHOLDS } from '../types/gestures';
import {
  isIndexExtended,
  isMiddleExtended,
  isRingExtended,
  isPinkyExtended,
  isPinching,
  getIndexTipPosition,
  getWristPosition,
  isFist,
  isOpenPalm,
} from './gestureRules';

interface GestureFrame {
  gesture: GestureType;
  confidence: number;
  timestamp: number;
}

export class GestureClassifier {
  private thresholds: GestureThresholds;
  private history: GestureFrame[] = [];
  private maxHistory = 10;
  private previousWristPosition: { x: number; y: number } | null = null;
  private previousWristTimestamp = 0;
  
  private wasFist = false;
  private wasOpen = false;
  private transitionCooldown = 0;
  private wipeConfirmFrames = 0;

  constructor(thresholds?: Partial<GestureThresholds>) {
    this.thresholds = { ...DEFAULT_THRESHOLDS, ...thresholds };
  }

  updateThresholds(thresholds: Partial<GestureThresholds>): void {
    this.thresholds = { ...this.thresholds, ...thresholds };
  }

  classify(landmarks: NormalizedLandmark[]): GestureResult {
    if (!landmarks || landmarks.length < 21) {
      return { type: GestureType.NONE, confidence: 0, position: null, landmarks: null };
    }

    const now = performance.now();
    const candidates = this.evaluateAllGestures(landmarks, now);
    candidates.sort((a, b) => b.confidence - a.confidence);
    const resolved = this.resolveConflicts(candidates);

    if (resolved.confidence < this.thresholds.minConfidence) {
      return { type: GestureType.NONE, confidence: resolved.confidence, position: null, landmarks };
    }

    this.addToHistory({ gesture: resolved.type, confidence: resolved.confidence, timestamp: now });
    const position = getIndexTipPosition(landmarks);

    return {
      type: resolved.type,
      confidence: resolved.confidence,
      position,
      landmarks,
    };
  }

  private evaluateAllGestures(
    landmarks: NormalizedLandmark[],
    now: number
  ): Array<{ type: GestureType; confidence: number }> {
    const candidates: Array<{ type: GestureType; confidence: number }> = [];

    const index = isIndexExtended(landmarks);
    const middle = isMiddleExtended(landmarks);
    const ring = isRingExtended(landmarks);
    const pinky = isPinkyExtended(landmarks);
    const fist = isFist(landmarks);
    const openPalm = isOpenPalm(landmarks);
    const pinch = isPinching(landmarks, this.thresholds.pinchThreshold);

    if (index && !middle && !ring && !pinky) {
      candidates.push({ type: GestureType.DRAW, confidence: 0.95 });
    }

    if (index && middle && !ring && !pinky) {
      candidates.push({ type: GestureType.ERASE, confidence: 0.92 });
    }

    if (pinch) {
      candidates.push({ type: GestureType.PINCH, confidence: 0.90 });
    }

    if (openPalm) {
      const wristVel = this.calculateWristVelocity(landmarks, now);
      if (wristVel > this.thresholds.wipeVelocityThreshold) {
        this.wipeConfirmFrames++;
        if (this.wipeConfirmFrames >= this.thresholds.wipeFrameCount) {
          candidates.push({ type: GestureType.WIPE, confidence: 0.88 });
        }
      } else {
        this.wipeConfirmFrames = Math.max(0, this.wipeConfirmFrames - 1);
        candidates.push({ type: GestureType.PAN, confidence: 0.70 });
      }
    } else {
      this.wipeConfirmFrames = 0;
    }

    if (this.transitionCooldown <= 0) {
      if (fist && !this.wasFist) {
        this.wasFist = true;
        this.wasOpen = false;
      } else if (openPalm && this.wasFist) {
        candidates.push({ type: GestureType.UNDO, confidence: 0.85 });
        this.wasFist = false;
        this.transitionCooldown = 20;
      }

      if (openPalm && !this.wasOpen) {
        this.wasOpen = true;
      } else if (fist && this.wasOpen && !this.wasFist) {
        candidates.push({ type: GestureType.REDO, confidence: 0.85 });
        this.wasOpen = false;
        this.transitionCooldown = 20;
      }
    } else {
      this.transitionCooldown--;
      if (!fist) this.wasFist = false;
      if (!openPalm) this.wasOpen = false;
    }

    if (pinch && middle && ring && pinky) {
      candidates.push({ type: GestureType.CONFIRM, confidence: 0.85 });
    }

    if (candidates.length === 0) {
      candidates.push({ type: GestureType.NONE, confidence: 1.0 });
    }

    return candidates;
  }

  private resolveConflicts(
    candidates: Array<{ type: GestureType; confidence: number }>
  ): { type: GestureType; confidence: number } {
    if (candidates.length === 0) {
      return { type: GestureType.NONE, confidence: 0 };
    }

    const hasErase = candidates.find(c => c.type === GestureType.ERASE);
    const hasDraw = candidates.find(c => c.type === GestureType.DRAW);
    if (hasErase && hasDraw) return hasErase;

    const hasWipe = candidates.find(c => c.type === GestureType.WIPE);
    if (hasWipe) return hasWipe;

    const hasUndo = candidates.find(c => c.type === GestureType.UNDO);
    if (hasUndo) return hasUndo;
    const hasRedo = candidates.find(c => c.type === GestureType.REDO);
    if (hasRedo) return hasRedo;

    return candidates[0];
  }

  private calculateWristVelocity(landmarks: NormalizedLandmark[], now: number): number {
    const wrist = getWristPosition(landmarks);
    
    if (this.previousWristPosition && this.previousWristTimestamp > 0) {
      const dt = (now - this.previousWristTimestamp) / 1000;
      if (dt > 0 && dt < 0.5) {
        const dx = wrist.x - this.previousWristPosition.x;
        const velocity = Math.abs(dx) / dt;
        this.previousWristPosition = wrist;
        this.previousWristTimestamp = now;
        return velocity;
      }
    }
    
    this.previousWristPosition = wrist;
    this.previousWristTimestamp = now;
    return 0;
  }

  private addToHistory(frame: GestureFrame): void {
    this.history.push(frame);
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  getLastGesture(): GestureType {
    return this.history.length > 0
      ? this.history[this.history.length - 1].gesture
      : GestureType.NONE;
  }

  reset(): void {
    this.history = [];
    this.previousWristPosition = null;
    this.previousWristTimestamp = 0;
    this.wasFist = false;
    this.wasOpen = false;
    this.transitionCooldown = 0;
    this.wipeConfirmFrames = 0;
  }
}
