import { useRef } from 'react';
import { CuboidCollider, RigidBody, useBeforePhysicsStep, useRapier } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { FIXED_STEP } from '../../core/constants';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';
import { sampleTrack, trackLength } from './trackSpline';
// Dev-only kinematic test body: verifies real Rapier sensor callbacks, not vehicle/AI behavior.
export function SensorProbe() {
  const { rapier } = useRapier();
  const body = useRef<RapierRigidBody>(null);
  useBeforePhysicsStep(() => {
    const p = runtime.sensorProbe;
    if (!p.active || !body.current) return;
    runtime.bodies.set('probe', body.current);
    if (p.asPlayer && useRace.getState().phase !== 'racing') return;
    p.elapsed += FIXED_STEP;
    const u = (p.elapsed * 38) / trackLength;
    const s = sampleTrack(u);
    body.current.setNextKinematicTranslation({ x: s.point.x, y: 1.5, z: s.point.z });
    if (u >= (p.asPlayer ? 3.03 : 1.03)) p.active = false;
  });
  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      position={[0, -20, 0]}
      colliders={false}
      userData={{ id: 'probe' }}
    >
      <CuboidCollider
        args={[0.2, 0.2, 0.2]}
        sensor
        activeCollisionTypes={rapier.ActiveCollisionTypes.ALL}
      />
    </RigidBody>
  );
}
