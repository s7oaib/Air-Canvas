/**
 * Settings Store — Zustand state for user preferences.
 */

import { create } from 'zustand';
import { DEFAULT_THRESHOLDS } from '../types/gestures';

interface SettingsState {
  // Gesture settings
  sensitivity: number;       // 0.6–0.95 (confidence threshold)
  dwellDuration: number;     // 400–2000 ms
  dominantHand: 'right' | 'left';
  
  // Display settings
  highContrast: boolean;
  showCameraFeed: boolean;
  showLandmarks: boolean;
  
  // App state
  onboardingCompleted: boolean;
  settingsOpen: boolean;
  
  // Actions
  setSensitivity: (value: number) => void;
  setDwellDuration: (value: number) => void;
  setDominantHand: (hand: 'right' | 'left') => void;
  setHighContrast: (enabled: boolean) => void;
  setShowCameraFeed: (show: boolean) => void;
  setShowLandmarks: (show: boolean) => void;
  setOnboardingCompleted: (completed: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  clearAllData: () => void;
  loadSettings: (settings: Partial<SettingsState>) => void;
}

const SETTINGS_KEY = 'air-canvas-settings';

function loadPersistedSettings(): Partial<SettingsState> {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore
  }
  return {};
}

function persistSettings(state: Partial<SettingsState>): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({
      sensitivity: state.sensitivity,
      dwellDuration: state.dwellDuration,
      dominantHand: state.dominantHand,
      highContrast: state.highContrast,
      showCameraFeed: state.showCameraFeed,
      showLandmarks: state.showLandmarks,
      onboardingCompleted: state.onboardingCompleted,
    }));
  } catch {
    // ignore quota exceeded
  }
}

const saved = loadPersistedSettings();

export const useSettingsStore = create<SettingsState>((set, get) => ({
  sensitivity: saved.sensitivity ?? DEFAULT_THRESHOLDS.minConfidence,
  dwellDuration: saved.dwellDuration ?? DEFAULT_THRESHOLDS.dwellDuration,
  dominantHand: (saved.dominantHand as 'right' | 'left') ?? 'right',
  highContrast: saved.highContrast ?? false,
  showCameraFeed: saved.showCameraFeed ?? true,
  showLandmarks: saved.showLandmarks ?? false,
  onboardingCompleted: saved.onboardingCompleted ?? false,
  settingsOpen: false,

  setSensitivity: (value) => {
    set({ sensitivity: Math.max(0.6, Math.min(0.95, value)) });
    persistSettings(get());
  },
  setDwellDuration: (value) => {
    set({ dwellDuration: Math.max(400, Math.min(2000, value)) });
    persistSettings(get());
  },
  setDominantHand: (hand) => {
    set({ dominantHand: hand });
    persistSettings(get());
  },
  setHighContrast: (enabled) => {
    set({ highContrast: enabled });
    persistSettings(get());
  },
  setShowCameraFeed: (show) => {
    set({ showCameraFeed: show });
    persistSettings(get());
  },
  setShowLandmarks: (show) => {
    set({ showLandmarks: show });
    persistSettings(get());
  },
  setOnboardingCompleted: (completed) => {
    set({ onboardingCompleted: completed });
    persistSettings(get());
  },
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  clearAllData: () => {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem('air-canvas-data');
    set({
      sensitivity: DEFAULT_THRESHOLDS.minConfidence,
      dwellDuration: DEFAULT_THRESHOLDS.dwellDuration,
      dominantHand: 'right',
      highContrast: false,
      showCameraFeed: true,
      showLandmarks: false,
      onboardingCompleted: false,
    });
  },
  loadSettings: (settings) => {
    set(settings);
    persistSettings(get());
  },
}));
