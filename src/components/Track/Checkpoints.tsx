import { useRef } from 'react';
import { CuboidCollider, RigidBody, useAfterPhysicsStep } from '@react-three/rapier';
import type { RapierRigidBody } from '@react-three/rapier';
import { RACE, TRACK } from '../../core/constants';
import { sampleTrack } from './trackSpline';
import { runtime } from '../../core/runtime';
import { crossedCheckpoint, passCheckpoint } from '../../core/raceMachine';
import { useRace } from '../../core/store';
const checkpoints = Array.from({ length: RACE.checkpoints }, (_, i) =>
  sampleTrack(i / RACE.checkpoints),
);
type Point = { x: number; z: number };
type Segment = { from: Point; to: Point; epoch: number };
export function Checkpoints() {
  const active = useRef(new Map<number, Set<number>>()),
    segments = useRef(new Map<number, Segment>());
  function attempt(body: RapierRigidBody, index: number) {
    const id = (body.userData as { id?: string } | undefined)?.id,
      segment = segments.current.get(body.handle);
    if (!id || !segment) return;
    const c = checkpoints[index];
    if (
      !crossedCheckpoint(
        segment.from,
        segment.to,
        c.point,
        c.tangent,
        c.normal,
        TRACK.width / 2 + 0.5,
      )
    )
      return;
    const phase = useRace.getState().phase;
    if (id === 'player' && phase === 'racing')
      runtime.lap = passCheckpoint(runtime.lap, index, 1, runtime.elapsed);
    if (id.startsWith('ai-') && ['racing', 'finished'].includes(phase)) {
      const racer = runtime.racers[Number(id.split('-')[1])];
      racer.lap = passCheckpoint(racer.lap, index, 1, runtime.elapsed);
    }
    if (id === 'probe') {
      const p = runtime.sensorProbe;
      p.lap = passCheckpoint(p.lap, index, 1, p.elapsed);
      if (p.asPlayer && phase === 'racing')
        runtime.lap = passCheckpoint(runtime.lap, index, 1, runtime.elapsed);
    }
  }
  useAfterPhysicsStep(() => {
    for (const body of runtime.bodies.values()) {
      const position = body.translation(),
        old = segments.current.get(body.handle);
      const to = { x: position.x, z: position.z };
      const teleported =
        !old || old.epoch !== runtime.reset || Math.hypot(old.to.x - to.x, old.to.z - to.z) > 4;
      segments.current.set(body.handle, {
        from: teleported ? to : old.to,
        to,
        epoch: runtime.reset,
      });
      const id = (body.userData as { id?: string } | undefined)?.id;
      const expected =
        id === 'player'
          ? runtime.lap.nextCheckpoint
          : id === 'probe'
            ? runtime.sensorProbe.lap.nextCheckpoint
            : id?.startsWith('ai-')
              ? runtime.racers[Number(id.split('-')[1])].lap.nextCheckpoint
              : null;
      // The finite sensor plane is authoritative even if Rapier coalesces enter
      // notifications during multiple fixed steps in a rendered frame.
      if (expected !== null) attempt(body, expected);
    }
  });
  return (
    <RigidBody type="fixed" colliders={false}>
      {checkpoints.map((s, i) => (
        <CuboidCollider
          key={i}
          args={[TRACK.width / 2 + 0.5, 3, 0.6]}
          position={[s.point.x, 2, s.point.z]}
          rotation={[0, s.yaw, 0]}
          sensor
          onIntersectionEnter={({ other }) => {
            const b = other.rigidBody;
            if (!b) return;
            let set = active.current.get(b.handle);
            if (!set) {
              set = new Set();
              active.current.set(b.handle, set);
            }
            set.add(i);
            attempt(b, i);
          }}
          onIntersectionExit={({ other }) => {
            if (other.rigidBody) active.current.get(other.rigidBody.handle)?.delete(i);
          }}
        />
      ))}
    </RigidBody>
  );
}
