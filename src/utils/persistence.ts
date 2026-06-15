/**
 * localStorage persistence for Air Canvas.
 */

import type { Stroke } from '../types/canvas';

const STORAGE_KEY = 'air-canvas-data';

interface PersistedData {
  strokes: Stroke[];
  color: string;
  width: number;
  savedAt: number;
}

/** Save canvas data to localStorage */
export function saveToStorage(data: { strokes: Stroke[]; color: string; width: number }): boolean {
  try {
    const payload: PersistedData = {
      ...data,
      savedAt: Date.now(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    // localStorage quota exceeded or unavailable
    console.warn('Air Canvas: Failed to save to localStorage');
    return false;
  }
}

/** Load canvas data from localStorage */
export function loadFromStorage(): PersistedData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as PersistedData;
    // Validate basic structure
    if (data && Array.isArray(data.strokes)) {
      return data;
    }
    return null;
  } catch {
    console.warn('Air Canvas: Failed to load from localStorage');
    return null;
  }
}

/** Clear all canvas data from localStorage */
export function clearStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/** Get the time of last save */
export function getLastSaveTime(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as PersistedData;
    return data.savedAt || null;
  } catch {
    return null;
  }
}
