import { useRef } from 'react';
import type { RefObject } from 'react';
import { useBeforePhysicsStep } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { AI, CAR, FIXED_STEP, TRACK } from '../../core/constants';
import { sampleTrack } from '../Track/trackSpline';
import { useRace } from '../../core/store';
import { runtime } from '../../core/runtime';
import type { DriveInput } from '../../hooks/useInput';
import { CARS } from '../../core/cars';
import { resetBody, stepVehicle } from '../../core/vehiclePhysics';
export { resetBody } from '../../core/vehiclePhysics';
export type Spawn = { x: number; z: number; yaw: number };
export function useCarController(
  bodyRef: RefObject<RapierRigidBody | null>,
  getInput: () => DriveInput,
  spawn: Spawn,
  slot = 0,
) {
  const player = slot === 0;
  const lastReset = useRef(-1);
  const held = useRef(false);
  const parked = useRef(false);
  useBeforePhysicsStep(() => {
    const body = bodyRef.current;
    if (!body) return;
    runtime.bodies.set(slot === 0 ? 'player' : `ai-${slot}`, body);
    const racer = runtime.racers[slot];
    let input = getInput();
    if (player && runtime.probe.active) {
      const p = runtime.probe;
      p.elapsed += FIXED_STEP;
      input = {
        throttle: 1,
        steer: p.elapsed > 4 ? 0.65 : 0,
        handbrake: p.elapsed > 7,
        reset: false,
      };
      if (p.elapsed > 10) {
        p.active = false;
        p.done = true;
        input = { throttle: 0, steer: 0, handbrake: false, reset: false };
      }
    }
    if (lastReset.current !== runtime.reset || (input.reset && !held.current)) {
      let reset = spawn;
      if (lastReset.current === runtime.reset) {
        const s = sampleTrack(((racer.lap.nextCheckpoint - 1 + 24) % 24) / 24 + 0.003);
        reset = { x: s.point.x, z: s.point.z, yaw: s.yaw };
      }
      resetBody(body, reset);
      parked.current = false;
      lastReset.current = runtime.reset;
    }
    held.current = input.reset;
    if (racer.lap.finishedAt !== null) {
      if (!parked.current) {
        const parking = sampleTrack(0.02, TRACK.width / 2 + 8 + slot * 2.5);
        body.setTranslation({ x: parking.point.x, y: 0.6, z: parking.point.z }, true);
        parked.current = true;
      }
      body.setEnabled(false);
    }
    if (
      (racer.lap.finishedAt !== null ||
        (useRace.getState().phase !== 'racing' &&
          !(useRace.getState().phase === 'finished' && !player))) &&
      !runtime.crash.running &&
      !runtime.crash.pending &&
      !runtime.probe.active
    ) {
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      if (player) {
        runtime.speed = 0;
        runtime.position.copy(body.translation());
        const rotation = body.rotation();
        runtime.yaw = Math.atan2(2 * rotation.w * rotation.y, 1 - 2 * rotation.y * rotation.y);
      }
      return;
    }
    if (player && runtime.crash.pending) {
      const s = sampleTrack(0.05);
      resetBody(body, { x: s.point.x, z: s.point.z, yaw: s.yaw + Math.PI / 2 });
      body.setLinvel({ x: s.normal.x * CAR.maxSpeed, y: 0, z: s.normal.z * CAR.maxSpeed }, true);
      Object.assign(runtime.crash, {
        pending: false,
        running: true,
        elapsed: 0,
        maxDistance: 0,
        endSpeed: 0,
      });
    }
    if (player && runtime.crash.running)
      input = { throttle: 0, steer: 0, handbrake: false, reset: false, boost: false };
    const carSpec = player ? CARS[useRace.getState().car] || CARS['apex-gt'] : undefined;
    const wantsBoost = Boolean(player && input.boost && runtime.boost > 0.04 && !runtime.offroad);
    if (wantsBoost) input = { ...input, boost: true };
    const { pos, yaw, speed, side, nearest, offroad, v, q } = stepVehicle(body, input, carSpec);
    racer.position.copy(pos);
    racer.yaw = yaw;
    racer.speed = speed;
    racer.steer = input.steer;
    racer.u = nearest.u;
    racer.maxDistance = Math.max(racer.maxDistance, nearest.distance);
    if (!player || runtime.autoDrive) {
      racer.stuck = Math.abs(speed) < 1 ? racer.stuck + FIXED_STEP : 0;
      if (racer.stuck > AI.stuckTime) {
        const s = sampleTrack(
          ((racer.lap.nextCheckpoint - 1 + 24) % 24) / 24 + 0.003,
          slot % 2 ? -2 : 2,
        );
        resetBody(body, { x: s.point.x, z: s.point.z, yaw: s.yaw });
        racer.stuck = 0;
        racer.resets++;
        return;
      }
    }
    if (player) {
      runtime.offroad = offroad;
      runtime.nearestU = nearest.u;
      runtime.steer = input.steer;
      if (runtime.crash.running) {
        const c = runtime.crash;
        c.elapsed += FIXED_STEP;
        c.maxDistance = Math.max(c.maxDistance, nearest.distance);
        if (c.elapsed >= 3) {
          c.running = false;
          c.endSpeed = Math.hypot(v.x, v.z);
        }
      }
      runtime.position.copy(body.translation());
      runtime.yaw = yaw;
      runtime.speed = speed;
      runtime.lateralSpeed = side;
      runtime.drift = input.handbrake && Math.abs(side) > 1.2;

      // Boost consumption & drift charging
      if (wantsBoost && !offroad && input.throttle > 0) {
        runtime.boosting = true;
        runtime.boost = Math.max(0, runtime.boost - FIXED_STEP * 0.32);
      } else {
        runtime.boosting = false;
        if (runtime.drift && !offroad) {
          const chargeRate = carSpec?.nitroChargeRate ?? 0.28;
          runtime.boost = Math.min(1, runtime.boost + FIXED_STEP * chargeRate);
        }
      }

      // Check Boost Pads
      if (useRace.getState().phase === 'racing') {
        for (const padU of TRACK.boostPads) {
          const diff = Math.abs(nearest.u - padU);
          if ((diff < 0.012 || diff > 0.988) && nearest.distance < 4.8) {
            if (runtime.boost < 0.95) {
              runtime.boost = 1;
              runtime.boostPadSerial++;
              const forward = { x: Math.sin(yaw), z: Math.cos(yaw) };
              body.applyImpulse(
                { x: forward.x * body.mass() * 8, y: 0, z: forward.z * body.mass() * 8 },
                true,
              );
            }
            break;
          }
        }
      }

      runtime.ticks++;
      const p = runtime.probe;
      if (p.active) {
        p.maxSpeed = Math.max(p.maxSpeed, Math.abs(speed));
        p.maxLateral = Math.max(p.maxLateral, Math.abs(side));
        p.maxTilt = Math.max(p.maxTilt, Math.abs(q.x), Math.abs(q.z));
      }
    }
  });
}
