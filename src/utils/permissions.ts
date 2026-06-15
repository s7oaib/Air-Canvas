/**
 * Camera permission helpers for Air Canvas.
 */

export type PermissionStatus = 'prompt' | 'granted' | 'denied' | 'unsupported';

/** Check if getUserMedia is supported */
export function isCameraSupported(): boolean {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

/** Request camera permission and return the media stream */
export async function requestCameraAccess(): Promise<MediaStream> {
  if (!isCameraSupported()) {
    throw new Error('Camera API not supported in this browser');
  }

  return navigator.mediaDevices.getUserMedia({
    video: {
      width: { ideal: 640 },
      height: { ideal: 480 },
      facingMode: 'user',
      frameRate: { ideal: 30, max: 60 },
    },
    audio: false,
  });
}

/** Check current camera permission status without triggering prompt */
export async function checkCameraPermission(): Promise<PermissionStatus> {
  if (!isCameraSupported()) return 'unsupported';

  try {
    const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
    return result.state as PermissionStatus;
  } catch {
    // Firefox doesn't support querying camera permission
    return 'prompt';
  }
}

/** Stop all tracks of a media stream */
export function stopMediaStream(stream: MediaStream | null): void {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
  }
}
