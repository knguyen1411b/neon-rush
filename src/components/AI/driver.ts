import type { RapierRigidBody } from '@react-three/rapier';
import { AI } from '../../core/constants';
import { runtime } from '../../core/runtime';
import { nearestTrack, sampleTrack, trackLength } from '../Track/trackSpline';
import { angleDifference, lookAhead, steering, trafficControl } from './steering';
const neutralInput = () => ({ throttle: 0, steer: 0, handbrake: false, reset: false });
export function driveAI(body: RapierRigidBody | null, slot: number, maxSpeed: number) {
  if (!body) return neutralInput();
  const p = body.translation(),
    q = body.rotation(),
    v = body.linvel();
  const yaw = Math.atan2(2 * q.w * q.y, 1 - 2 * q.y * q.y),
    speed = Math.hypot(v.x, v.z);
  const nearest = nearestTrack(p.x, p.z),
    ahead = lookAhead(speed),
    sample = sampleTrack(nearest.u + ahead / trackLength);
  const future = sampleTrack(nearest.u + (ahead + 9) / trackLength);
  const here = sampleTrack(nearest.u);
  const curvature = Math.max(
    Math.abs(angleDifference(future.yaw, sample.yaw)) / 9,
    Math.abs(angleDifference(sample.yaw, here.yaw)) / ahead,
  );
  const baseLane =
    [0, 2.6, -2.6, 2.6][slot] / (1 + curvature * 8) +
    Math.sin(runtime.elapsed * 0.7 + slot * 2.3) * AI.noise;
  const { lane, pace } = trafficControl(
    { x: p.x, z: p.z, yaw },
    runtime.racers,
    slot,
    curvature,
    baseLane,
    maxSpeed,
  );
  const target = sampleTrack(
    nearest.u + ahead / trackLength,
    Math.max(-5, Math.min(5, lane)),
  ).point;
  return steering({ x: p.x, z: p.z, yaw, speed }, target, curvature, pace);
}
