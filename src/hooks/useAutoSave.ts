/**
 * useAutoSave — Hook for auto-saving canvas data to localStorage.
 * Saves every 10 seconds via debounce, and on unmount.
 */

import { useEffect, useRef } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { saveToStorage, loadFromStorage } from '../utils/persistence';

const AUTO_SAVE_INTERVAL = 10000; // 10 seconds

export function useAutoSave(): void {
  const saveTimerRef = useRef<number>(0);
  const lastSaveRef = useRef<number>(0);

  // Load saved data on mount
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved && saved.strokes.length > 0) {
      useCanvasStore.getState().loadFromStorage(saved);
    }
  }, []);

  // Auto-save on interval
  useEffect(() => {
    const save = () => {
      const state = useCanvasStore.getState().getSerializableState();
      saveToStorage(state);
      lastSaveRef.current = Date.now();
    };

    saveTimerRef.current = window.setInterval(save, AUTO_SAVE_INTERVAL);

    // Save on page unload
    const handleUnload = () => save();
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(saveTimerRef.current);
      window.removeEventListener('beforeunload', handleUnload);
      // Final save on unmount
      save();
    };
  }, []);
}
