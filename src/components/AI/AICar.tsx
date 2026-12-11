import { useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { AI } from '../../core/constants';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';
import { CarModel } from '../Car/CarModel';
import { useCarController } from '../Car/useCarController';
import { gridSpawn } from '../Track/trackSpline';
import { driveAI } from './driver';

export function AICar({ slot }: { slot: number }) {
  const body = useRef<RapierRigidBody>(null),
    spawn = gridSpawn(slot);

  useCarController(
    body,
    () => {
      const diff = useRace.getState().aiDifficulty;
      const mult = diff === 'easy' ? 0.84 : diff === 'hard' ? 1.14 : 1.0;
      const baseSpeed = AI.speeds[slot - 1] * mult;
      return driveAI(body.current, slot, baseSpeed);
    },
    spawn,
    slot,
  );

  return (
    <RigidBody
      ref={body}
      colliders={false}
      ccd
      enabledRotations={[false, true, false]}
      angularDamping={1}
      friction={0.02}
      position={[spawn.x, 0.6, spawn.z]}
      userData={{ id: `ai-${slot}` }}
    >
      <CuboidCollider
        args={[0.95, 0.32, 1.95]}
        position={[0, -0.1, 0]}
        mass={1000}
        friction={0.02}
        restitution={0.05}
      />
      <CarModel slot={slot} color={runtime.racers[slot].color} />
    </RigidBody>
  );
}
