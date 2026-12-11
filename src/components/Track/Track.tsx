import { useMemo, useRef } from 'react';
import {
  CuboidCollider,
  RigidBody,
  TrimeshCollider,
  useRapier,
  useBeforePhysicsStep,
} from '@react-three/rapier';
import type { RapierCollider } from '@react-three/rapier';
import { DoubleSide } from 'three';
import { TRACK } from '../../core/constants';
import { makeRibbon, sampleTrack } from './trackSpline';
import { Barriers } from './Barriers';
import { Checkpoints } from './Checkpoints';
import { BoostPads } from './BoostPads';
import { makeRoadShape } from './trackPhysics';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';

export function Track() {
  const { rapier, world } = useRapier();
  const collider = useRef<RapierCollider>(null);
  const applied = useRef<number | null>(null);
  const theme = useRace((s) => s.theme);
  const road = useMemo(() => makeRibbon(-TRACK.width / 2, TRACK.width / 2), []);
  const edges = useMemo(
    () =>
      [-1, 1].map((side) =>
        makeRibbon(side * (TRACK.width / 2 - 0.18), side * (TRACK.width / 2 + 0.02), 0.04),
      ),
    [],
  );
  const start = sampleTrack(0);

  useBeforePhysicsStep(() => {
    const live = collider.current && world.getCollider(collider.current.handle);
    if (live && applied.current !== live.handle) {
      live.setShape(makeRoadShape(rapier, road));
      applied.current = live.handle;
      runtime.roadReady = true;
    }
  });

  const isNeon = theme === 'neon';

  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[500, 0.25, 500]} position={[0, -0.25, 0]} friction={0.4} />
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[1000, 1000]} />
          <meshStandardMaterial color={isNeon ? '#060911' : '#8eaa74'} roughness={0.8} />
        </mesh>
      </RigidBody>
      <RigidBody type="fixed" colliders={false}>
        <TrimeshCollider
          ref={collider}
          args={[road.attributes.position.array, road.index!.array]}
        />
        <mesh geometry={road} receiveShadow>
          <meshStandardMaterial
            color={isNeon ? '#0d111a' : '#444d4c'}
            side={DoubleSide}
            roughness={isNeon ? 0.75 : 0.94}
            metalness={isNeon ? 0.2 : 0}
          />
        </mesh>
      </RigidBody>
      {edges.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial
            color={isNeon ? '#00f0ff' : '#edeed9'}
            emissive={isNeon ? '#00e5ff' : '#000000'}
            emissiveIntensity={isNeon ? 1.4 : 0}
            side={DoubleSide}
            toneMapped={!isNeon}
          />
        </mesh>
      ))}
      {Array.from({ length: 80 }, (_, i) => {
        const s = sampleTrack(i / 80);
        return (
          <mesh key={i} position={[s.point.x, 0.05, s.point.z]} rotation={[0, s.yaw, 0]}>
            <boxGeometry args={[0.12, 0.015, 1.1]} />
            <meshStandardMaterial
              color={isNeon ? '#204060' : '#a2aaa2'}
              emissive={isNeon ? '#00f0ff' : '#000000'}
              emissiveIntensity={isNeon ? 0.4 : 0}
            />
          </mesh>
        );
      })}
      <group position={[start.point.x, 0.06, start.point.z]} rotation-y={start.yaw}>
        {Array.from({ length: 20 }, (_, i) => (
          <mesh key={i} position={[((i % 10) - 4.5) * 1.5, 0, Math.floor(i / 10) * 0.7]}>
            <boxGeometry args={[1.5, 0.025, 0.7]} />
            <meshStandardMaterial
              color={
                ((i % 10) + Math.floor(i / 10)) % 2
                  ? isNeon
                    ? '#00ffff'
                    : '#f5f0de'
                  : isNeon
                    ? '#ff007f'
                    : '#17251f'
              }
              emissive={
                isNeon ? (((i % 10) + Math.floor(i / 10)) % 2 ? '#00f0ff' : '#ff007f') : '#000000'
              }
              emissiveIntensity={isNeon ? 1.2 : 0}
            />
          </mesh>
        ))}
      </group>
      <BoostPads />
      <Barriers />
      <Checkpoints />
    </>
  );
}
