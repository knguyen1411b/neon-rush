import type { RapierRigidBody } from '@react-three/rapier';
import type { DriveInput } from '../hooks/useInput';
import { CAR, FIXED_STEP, TRACK } from './constants';
import { nearestTrack } from '../components/Track/trackSpline';
import type { Spawn } from '../components/Car/useCarController';
export function resetBody(body: RapierRigidBody, spawn: Spawn) {
  body.setEnabled(true);
  body.setTranslation({ x: spawn.x, y: 0.6, z: spawn.z }, true);
  body.setRotation({ x: 0, y: Math.sin(spawn.yaw / 2), z: 0, w: Math.cos(spawn.yaw / 2) }, true);
  body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  body.resetForces(true);
  body.resetTorques(true);
}
export function stepVehicle(body: RapierRigidBody, input: DriveInput, spec?: Partial<typeof CAR>) {
  const cfg = spec ? { ...CAR, ...spec } : CAR;
  const q = body.rotation(),
    yaw = Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.z * q.z));
  const f = { x: Math.sin(yaw), z: Math.cos(yaw) },
    r = { x: Math.cos(yaw), z: -Math.sin(yaw) };
  const v = body.linvel(),
    mass = body.mass(),
    speed = v.x * f.x + v.z * f.z,
    side = v.x * r.x + v.z * r.z;
  const pos = body.translation(),
    nearest = nearestTrack(pos.x, pos.z),
    offroad = nearest.distance > TRACK.width / 2;
  const grip = input.handbrake ? cfg.handbrakeGrip : cfg.lateralGrip;
  body.setLinearDamping(offroad ? cfg.offroadDrag : cfg.damping);
  const isBoosting = Boolean(input.boost && !offroad && input.throttle > 0 && speed >= 0);
  const enginePower = isBoosting ? cfg.boostForce : cfg.engineForce;
  const force = input.throttle < 0 && speed > 1 ? -cfg.brakeForce : input.throttle * enginePower;
  body.applyImpulse(
    {
      x: f.x * force * mass * FIXED_STEP - r.x * side * mass * Math.min(grip * FIXED_STEP, 1),
      y: 0,
      z: f.z * force * mass * FIXED_STEP - r.z * side * mass * Math.min(grip * FIXED_STEP, 1),
    },
    true,
  );
  const standardCap = speed < 0 ? cfg.reverseSpeed : cfg.maxSpeed;
  const cap = offroad ? cfg.offroadMaxSpeed : isBoosting ? cfg.boostMaxSpeed : standardCap;
  const next = body.linvel(),
    horizontal = Math.hypot(next.x, next.z);
  if (horizontal > cap)
    body.setLinvel(
      { x: (next.x * cap) / horizontal, y: next.y, z: (next.z * cap) / horizontal },
      true,
    );
  const target =
    input.steer *
    cfg.steering *
    Math.min(Math.abs(speed) / 8, 1) *
    Math.sign(speed) *
    (input.handbrake ? 1.25 : 1);
  body.applyTorqueImpulse(
    { x: 0, y: (target - body.angvel().y) * mass * cfg.angularResponse * FIXED_STEP, z: 0 },
    true,
  );
  return { pos, yaw, speed, side, nearest, offroad, v, q };
}
