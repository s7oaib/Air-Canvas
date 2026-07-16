/**
 * App.tsx — Root component for Air Canvas.
 * 
 * Orchestrates the complete application flow:
 * 1. Permission screen → camera access
 * 2. Onboarding tour (first visit)
 * 3. Main canvas with gesture tracking
 * 4. Toolbar, settings, and export
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { PermissionScreen } from './components/PermissionScreen';
import { Onboarding } from './components/Onboarding';
import { DrawingCanvas } from './components/DrawingCanvas';
import { CameraFeed } from './components/CameraFeed';
import { Toolbar } from './components/Toolbar';
import { GestureIndicator } from './components/GestureIndicator';
import { HandNotDetected } from './components/HandNotDetected';
import { SettingsPanel } from './components/SettingsPanel';
import { ExportModal } from './components/ExportModal';
import { LandingPage } from './components/LandingPage';
import { useMediaPipe } from './hooks/useMediaPipe';
import { useGestureClassifier } from './hooks/useGestureClassifier';
import { useAutoSave } from './hooks/useAutoSave';
import { useCanvasStore } from './store/canvasStore';
import { useSettingsStore } from './store/settingsStore';
import { requestCameraAccess, stopMediaStream } from './utils/permissions';
import { GestureType } from './types/gestures';
import type { NormalizedLandmark } from './types/gestures';

type AppState = 'landing' | 'permission' | 'loading' | 'ready';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('landing');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [useMouseInput, setUseMouseInput] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [handVisible, setHandVisible] = useState(true);
  const [displayGesture, setDisplayGesture] = useState<GestureType>(GestureType.NONE);
  
  const landmarksRef = useRef<NormalizedLandmark[] | null>(null);
  const noHandTimerRef = useRef<number>(0);
  const noHandTimeoutRef = useRef<any>(null);
  
  const highContrast = useSettingsStore((s) => s.highContrast);
  const showCameraFeed = useSettingsStore((s) => s.showCameraFeed);
  const showLandmarks = useSettingsStore((s) => s.showLandmarks);
  const onboardingCompleted = useSettingsStore((s) => s.onboardingCompleted);
  const setOnboardingCompleted = useSettingsStore((s) => s.setOnboardingCompleted);

  // Auto-save hook
  useAutoSave();

  // Gesture classifier
  const { processLandmarks, handleNoHand, currentGesture, cursorPosition } = useGestureClassifier(
    window.innerWidth,
    window.innerHeight,
  );

  // Callbacks for MediaPipe
  const onLandmarks = useCallback((landmarks: NormalizedLandmark[]) => {
    setHandVisible(true);
    landmarksRef.current = landmarks;
    noHandTimerRef.current = 0;
    if (noHandTimeoutRef.current) {
      clearTimeout(noHandTimeoutRef.current);
      noHandTimeoutRef.current = null;
    }
    
    processLandmarks(landmarks);
    setDisplayGesture(currentGesture.current);
  }, [processLandmarks, currentGesture]);

  const onNoHand = useCallback(() => {
    landmarksRef.current = null;
    noHandTimerRef.current++;
    handleNoHand();
    setDisplayGesture(GestureType.NONE);
    
    // Show banner after ~90 frames (~3 seconds at 30fps)
    if (noHandTimerRef.current > 90 && !noHandTimeoutRef.current) {
      noHandTimeoutRef.current = setTimeout(() => {
        setHandVisible(false);
      }, 100);
    }
  }, [handleNoHand]);

  // MediaPipe hook
  const { isLoading, error: mpError } = useMediaPipe({
    enabled: appState === 'ready' && !useMouseInput,
    videoElement,
    onLandmarks,
    onNoHand,
  });

  // Handle camera permission
  const handleAllowCamera = useCallback(async () => {
    try {
      setCameraError(null);
      const stream = await requestCameraAccess();
      setCameraStream(stream);
      setAppState('ready');
      
      if (!onboardingCompleted) {
        setShowOnboarding(true);
      }
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Camera access denied: ${err.message}`
          : 'Camera access denied. Please allow camera permissions and try again.'
      );
    }
  }, [onboardingCompleted]);

  const handleMouseOnly = useCallback(() => {
    setUseMouseInput(true);
    setAppState('ready');
    setHandVisible(true);
    
    if (!onboardingCompleted) {
      setShowOnboarding(true);
    }
  }, [onboardingCompleted]);

  const handleBackToLanding = useCallback(() => {
    stopMediaStream(cameraStream);
    setCameraStream(null);
    setVideoElement(null);
    setUseMouseInput(false);
    setShowOnboarding(false);
    setAppState('landing');
  }, [cameraStream]);

  const handleOnboardingComplete = useCallback(() => {
    setShowOnboarding(false);
    setOnboardingCompleted(true);
  }, [setOnboardingCompleted]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (appState !== 'ready') return;
      
      // Ctrl+Z → Undo
      if (e.ctrlKey && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useCanvasStore.getState().undo();
      }
      // Ctrl+Y or Ctrl+Shift+Z → Redo
      if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'z')) {
        e.preventDefault();
        useCanvasStore.getState().redo();
      }
      // 1, 2, 3 → Brush sizes
      if (e.key === '1') useCanvasStore.getState().setBrushWidth(3);
      if (e.key === '2') useCanvasStore.getState().setBrushWidth(8);
      if (e.key === '3') useCanvasStore.getState().setBrushWidth(18);
      // D → Draw, E → Erase
      if (e.key === 'd' || e.key === 'D') useCanvasStore.getState().setTool('draw');
      if (e.key === 'e' || e.key === 'E') useCanvasStore.getState().setTool('erase');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appState]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopMediaStream(cameraStream);
    };
  }, [cameraStream]);

  // Apply high contrast mode
  useEffect(() => {
    document.documentElement.setAttribute('data-high-contrast', String(highContrast));
  }, [highContrast]);

  // ── Render ──
  if (appState === 'landing') {
    return <LandingPage onEnterWorkshop={() => setAppState('permission')} />;
  }

  if (appState === 'permission') {
    return <PermissionScreen onAllowCamera={handleAllowCamera} onUseMouseOnly={handleMouseOnly} onBackToLanding={handleBackToLanding} error={cameraError} />;
  }

  return (
    <div className="app-container" id="app-container">
      {/* Main Drawing Canvas */}
      <DrawingCanvas
        cursorPosition={cursorPosition}
        currentGesture={currentGesture}
        useMouseInput={useMouseInput}
      />

      {/* Camera Feed PiP */}
      <CameraFeed
        stream={cameraStream}
        visible={showCameraFeed && !useMouseInput}
        onVideoRef={setVideoElement}
        landmarks={landmarksRef}
        showLandmarks={showLandmarks}
      />

      {/* Toolbar */}
      <Toolbar onBackToLanding={handleBackToLanding} />

      {/* Gesture Indicator */}
      {!useMouseInput && <GestureIndicator gesture={displayGesture} />}

      {/* Hand Not Detected Banner */}
      {!useMouseInput && (
        <HandNotDetected visible={!handVisible} isLoading={isLoading} />
      )}

      {/* Settings Panel */}
      <SettingsPanel />

      {/* Export Modal */}
      <ExportModal />

      {/* Onboarding */}
      {showOnboarding && <Onboarding onComplete={handleOnboardingComplete} />}

      {/* Keyboard Shortcuts Hint */}
      {!useMouseInput ? null : (
        <div className="keyboard-hint" id="keyboard-hints">
          <span><kbd>D</kbd> Draw</span>
          <span><kbd>E</kbd> Erase</span>
          <span><kbd>Ctrl</kbd>+<kbd>Z</kbd> Undo</span>
          <span><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> Brush</span>
        </div>
      )}

      {/* MediaPipe Error */}
      {mpError && (
        <div className="toast glass-panel visible" style={{ background: 'rgba(255,75,75,0.15)', borderColor: 'rgba(255,75,75,0.3)' }}>
          ⚠️ Hand tracking error: {mpError}
        </div>
      )}
    </div>
  );
};

export default App;
