import { AI, CAR } from '../../core/constants';
import type { DriveInput } from '../../hooks/useInput';
export const clamp = (n: number, min = -1, max = 1) => Math.max(min, Math.min(max, n));
export const angleDifference = (a: number, b: number) =>
  Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const lookAhead = (speed: number) => AI.lookAheadBase + Math.abs(speed) * AI.lookAheadSpeed;
export function trafficControl(
  pose: { x: number; z: number; yaw: number },
  cars: ReadonlyArray<{
    id: number;
    position: { x: number; z: number };
    speed: number;
    lap: { finishedAt: number | null };
  }>,
  slot: number,
  curvature: number,
  lane: number,
  pace: number,
) {
  for (const other of cars) {
    if (other.id === slot || other.lap.finishedAt !== null) continue;
    const dx = other.position.x - pose.x,
      dz = other.position.z - pose.z;
    const front = dx * Math.sin(pose.yaw) + dz * Math.cos(pose.yaw),
      side = dx * Math.cos(pose.yaw) - dz * Math.sin(pose.yaw);
    if (front > 0 && front < 12 && Math.abs(side) < 2.4) {
      if (curvature < 0.018) lane += (slot % 2 === 0 ? -1 : 1) * 2.5;
      else pace = Math.min(pace, Math.max(5, other.speed + (front - 5) * 1.5));
    }
  }
  return { lane: clamp(lane, -5, 5), pace };
}
export function steering(
  pose: { x: number; z: number; yaw: number; speed: number },
  target: { x: number; z: number },
  curvature: number,
  maxSpeed: number,
): DriveInput {
  const angle = angleDifference(Math.atan2(target.x - pose.x, target.z - pose.z), pose.yaw);
  const distance = Math.max(2, Math.hypot(target.x - pose.x, target.z - pose.z));
  const yawRate = (2 * Math.max(Math.abs(pose.speed), 7) * Math.sin(angle)) / distance;
  const targetSpeed = Math.min(
    maxSpeed,
    Math.max(AI.minSpeed, maxSpeed / (1 + Math.abs(curvature) * AI.cornerSlowdown)),
  );
  return {
    steer: clamp((yawRate * AI.steerCompensation) / CAR.steering),
    throttle: clamp((targetSpeed * Math.max(0.3, Math.cos(angle)) - pose.speed) * 0.35),
    handbrake: false,
    reset: false,
  };
}
