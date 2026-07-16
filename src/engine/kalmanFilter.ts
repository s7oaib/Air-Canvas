/**
 * Kalman Filter for smoothing MediaPipe hand landmarks.
 * Reduces jitter without adding perceptible latency (<0.5ms per frame).
 * 
 * Applies a 1D Kalman filter independently to each coordinate (x, y, z)
 * of each landmark.
 */

interface KalmanState {
  x: number;   // estimated state
  p: number;   // estimation error covariance
  q: number;   // process noise covariance
  r: number;   // measurement noise covariance
  k: number;   // Kalman gain
}

export class KalmanFilter1D {
  private state: KalmanState;

  constructor(
    processNoise: number = 0.008,
    measurementNoise: number = 0.1,
    initialValue: number = 0
  ) {
    this.state = {
      x: initialValue,
      p: 1.0,
      q: processNoise,
      r: measurementNoise,
      k: 0,
    };
  }

  /** Update with new measurement and return filtered value */
  filter(measurement: number): number {
    // Calculate coordinate shift velocity (speed of movement)
    const velocity = Math.abs(measurement - this.state.x);
    
    // Dynamically adapt process noise. High speed = snap to measurement (zero lag).
    // Low speed = heavy smoothing (zero jitter).
    const adaptiveQ = this.state.q + velocity * 1.8;
    
    // Prediction step using adaptive process noise
    this.state.p += adaptiveQ;

    // Update step
    this.state.k = this.state.p / (this.state.p + this.state.r);
    this.state.x += this.state.k * (measurement - this.state.x);
    this.state.p *= (1 - this.state.k);

    return this.state.x;
  }

  /** Reset filter state */
  reset(initialValue: number = 0): void {
    this.state.x = initialValue;
    this.state.p = 1.0;
    this.state.k = 0;
  }
}

/**
 * Manages Kalman filters for all 21 landmarks (x, y, z each = 63 filters).
 */
export class LandmarkSmoother {
  private filters: KalmanFilter1D[][] = [];
  private initialized = false;

  private processNoise: number;
  private measurementNoise: number;

  constructor(
    processNoise: number = 0.008,
    measurementNoise: number = 0.1
  ) {
    this.processNoise = processNoise;
    this.measurementNoise = measurementNoise;
  }

  /**
   * Smooth an array of 21 landmarks.
   * Returns a new array with smoothed coordinates.
   */
  smooth(landmarks: Array<{ x: number; y: number; z: number }>): Array<{ x: number; y: number; z: number }> {
    if (!this.initialized) {
      this.initialize(landmarks);
      this.initialized = true;
    }

    return landmarks.map((lm, i) => ({
      x: this.filters[i][0].filter(lm.x),
      y: this.filters[i][1].filter(lm.y),
      z: this.filters[i][2].filter(lm.z),
    }));
  }

  private initialize(landmarks: Array<{ x: number; y: number; z: number }>): void {
    this.filters = landmarks.map((lm) => [
      new KalmanFilter1D(this.processNoise, this.measurementNoise, lm.x),
      new KalmanFilter1D(this.processNoise, this.measurementNoise, lm.y),
      new KalmanFilter1D(this.processNoise, this.measurementNoise, lm.z),
    ]);
  }

  /** Reset all filters */
  reset(): void {
    this.filters = [];
    this.initialized = false;
  }
}
