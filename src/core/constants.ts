export const CAR = {
  engineForce: 16,
  boostForce: 28,
  boostMaxSpeed: 56,
  lateralGrip: 9,
  damping: 0.18,
  maxSpeed: 42,
  steering: 1.65,
  angularResponse: 8,
  brakeForce: 30,
  reverseSpeed: 10,
  handbrakeGrip: 1.8,
  offroadDrag: 2.2,
  offroadMaxSpeed: 16,
};
export const RACE = { laps: 3, checkpoints: 24, countdown: 4 } as const;
export const TRACK = {
  width: 15,
  segments: 320,
  barrierHeight: 0.8,
  boostPads: [0.08, 0.38, 0.62, 0.88],
} as const;
export type CameraMode = 'chase' | 'hood' | 'close';
export const CAMERA_PROFILES: Record<
  CameraMode,
  { distance: number; height: number; smoothing: number; fov: number; lookAhead: number }
> = {
  chase: { distance: 8.8, height: 4.8, smoothing: 7.5, fov: 54, lookAhead: 5 },
  hood: { distance: -0.6, height: 0.95, smoothing: 18, fov: 68, lookAhead: 15 },
  close: { distance: 5.2, height: 2.6, smoothing: 10, fov: 58, lookAhead: 6 },
};
export const CAMERA = { distance: 9, height: 5, smoothing: 7, fov: 55, speedFov: 0.35 };
export const FIXED_STEP = 1 / 60;
export const AI = {
  speeds: [25, 28, 31],
  lookAheadBase: 6,
  lookAheadSpeed: 0.3,
  cornerSlowdown: 18,
  minSpeed: 10,
  stuckTime: 3,
  noise: 0.2,
  steerCompensation: 1.2,
};
