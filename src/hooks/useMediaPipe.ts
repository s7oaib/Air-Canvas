/**
 * useMediaPipe — Hook for MediaPipe Hands integration.
 * 
 * Manages the MediaPipe Hands lifecycle, camera feed, and
 * streams smoothed landmarks to the gesture classifier.
 * 
 * NOTE: @mediapipe/hands is loaded from CDN via a <script> tag at runtime
 * because the npm package is a Closure-compiled IIFE that doesn't work
 * as an ES module in Vite's bundler.
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import type { NormalizedLandmark } from '../types/gestures';
import { LandmarkSmoother } from '../engine/kalmanFilter';

const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240';

interface UseMediaPipeOptions {
  enabled: boolean;
  videoElement: HTMLVideoElement | null;
  onLandmarks: (landmarks: NormalizedLandmark[]) => void;
  onNoHand: () => void;
  maxNumHands?: number;
  modelComplexity?: 0 | 1;
  minDetectionConfidence?: number;
  minTrackingConfidence?: number;
}

interface UseMediaPipeReturn {
  isLoading: boolean;
  isRunning: boolean;
  error: string | null;
  fps: number;
}

/**
 * Load the MediaPipe Hands script from CDN.
 * Returns the Hands constructor from the global scope.
 */
function loadMediaPipeScript(): Promise<any> {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if ((window as any).Hands) {
      resolve((window as any).Hands);
      return;
    }

    // Check if script tag already exists
    const existing = document.querySelector('script[data-mediapipe-hands]');
    if (existing) {
      // Wait for the existing script to load
      existing.addEventListener('load', () => {
        if ((window as any).Hands) {
          resolve((window as any).Hands);
        } else {
          reject(new Error('MediaPipe Hands script loaded but Hands constructor not found.'));
        }
      });
      existing.addEventListener('error', () => {
        reject(new Error('Failed to load MediaPipe Hands from CDN.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = `${MEDIAPIPE_CDN}/hands.js`;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-mediapipe-hands', 'true');
    script.onload = () => {
      if ((window as any).Hands) {
        resolve((window as any).Hands);
      } else {
        reject(new Error('MediaPipe Hands script loaded but Hands constructor not found.'));
      }
    };
    script.onerror = () => {
      reject(new Error('Failed to load MediaPipe Hands from CDN. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });
}

export function useMediaPipe({
  enabled,
  videoElement,
  onLandmarks,
  onNoHand,
  maxNumHands = 1,
  modelComplexity = 1,
  minDetectionConfidence = 0.7,
  minTrackingConfidence = 0.5,
}: UseMediaPipeOptions): UseMediaPipeReturn {
  const handsRef = useRef<any>(null);
  const smootherRef = useRef<LandmarkSmoother>(new LandmarkSmoother());
  const animFrameRef = useRef<number>(0);
  const lastProcessTimeRef = useRef<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fps, setFps] = useState(0);
  
  const fpsCounterRef = useRef({ frames: 0, lastTime: performance.now() });
  
  // Store callbacks in refs to avoid re-creating the Hands instance
  const onLandmarksRef = useRef(onLandmarks);
  onLandmarksRef.current = onLandmarks;
  const onNoHandRef = useRef(onNoHand);
  onNoHandRef.current = onNoHand;

  const processFrame = useCallback(async () => {
    if (!handsRef.current || !videoElement || !enabled) return;
    
    if (videoElement.readyState >= 2) {
      const nowTime = performance.now();
      const elapsed = nowTime - lastProcessTimeRef.current;
      
      // Throttle to max ~40 FPS (25ms interval) to save CPU/GPU while maintaining peak responsiveness
      if (elapsed >= 25) {
        lastProcessTimeRef.current = nowTime;
        try {
          await handsRef.current.send({ image: videoElement });
          fpsCounterRef.current.frames++;
        } catch {
          // Frame processing error — continue
        }
      }
    }

    // FPS counter (tracks processed frames per second)
    const now = performance.now();
    if (now - fpsCounterRef.current.lastTime >= 1000) {
      setFps(fpsCounterRef.current.frames);
      fpsCounterRef.current.frames = 0;
      fpsCounterRef.current.lastTime = now;
    }
    
    animFrameRef.current = requestAnimationFrame(processFrame);
  }, [videoElement, enabled]);

  useEffect(() => {
    if (!enabled || !videoElement) return;

    let cancelled = false;

    const initHands = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Load MediaPipe Hands from CDN
        const HandsClass = await loadMediaPipeScript();

        if (cancelled) return;

        const hands = new HandsClass({
          locateFile: (file: string) => {
            return `${MEDIAPIPE_CDN}/${file}`;
          },
        });

        hands.setOptions({
          maxNumHands,
          modelComplexity,
          minDetectionConfidence,
          minTrackingConfidence,
        });

        hands.onResults((results: any) => {
          if (cancelled) return;
          
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const rawLandmarks = results.multiHandLandmarks[0] as NormalizedLandmark[];
            const smoothed = smootherRef.current.smooth(rawLandmarks);
            onLandmarksRef.current(smoothed);
          } else {
            onNoHandRef.current();
          }
        });

        await hands.initialize();
        
        if (cancelled) {
          hands.close();
          return;
        }

        handsRef.current = hands;
        setIsLoading(false);
        setIsRunning(true);
        
        // Start processing frames
        animFrameRef.current = requestAnimationFrame(processFrame);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to initialize hand tracking');
          setIsLoading(false);
        }
      }
    };

    initHands();

    return () => {
      cancelled = true;
      cancelAnimationFrame(animFrameRef.current);
      if (handsRef.current) {
        handsRef.current.close();
        handsRef.current = null;
      }
      smootherRef.current.reset();
      setIsRunning(false);
    };
  }, [enabled, videoElement, maxNumHands, modelComplexity, minDetectionConfidence, minTrackingConfidence, processFrame]);

  return { isLoading, isRunning, error, fps };
}
