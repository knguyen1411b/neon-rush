import { useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { CarModel } from './CarModel';
import { useCarController } from './useCarController';
import { useInput } from '../../hooks/useInput';
import { runtime } from '../../core/runtime';
import { gridSpawn } from '../Track/trackSpline';
import { driveAI } from '../AI/driver';
export function Car() {
  const body = useRef<RapierRigidBody>(null);
  const input = useInput();
  const spawn = gridSpawn(0);
  runtime.carRenders++;
  useCarController(
    body,
    () => (runtime.autoDrive ? driveAI(body.current, 0, runtime.autoSpeed) : input()),
    spawn,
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
      userData={{ id: 'player' }}
      onCollisionEnter={() => {
        if (Math.abs(runtime.speed) > 3 && runtime.elapsed - runtime.impactAt > 0.2) {
          runtime.impactAt = runtime.elapsed;
          runtime.impactSerial++;
          runtime.impactPoint.copy(runtime.position);
        }
      }}
    >
      <CuboidCollider
        args={[0.95, 0.32, 1.95]}
        position={[0, -0.1, 0]}
        mass={1000}
        friction={0.02}
        restitution={0.05}
      />
      <CarModel player />
    </RigidBody>
  );
}
