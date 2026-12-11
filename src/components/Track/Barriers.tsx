import { useLayoutEffect, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Color, InstancedMesh, Object3D } from 'three';
import { barrierBlocks as blocks, BARRIER_COUNT as count, trackLength } from './trackSpline';
import { TRACK } from '../../core/constants';
import { useRace } from '../../core/store';

export function Barriers() {
  const mesh = useRef<InstancedMesh>(null);
  const rails = useRef<InstancedMesh>(null);
  const theme = useRace((s) => s.theme);
  const isNeon = theme === 'neon';

  useLayoutEffect(() => {
    const o = new Object3D();
    const c = new Color();

    blocks.forEach((b, i) => {
      // Main barrier body
      o.position.set(b.x, TRACK.barrierHeight / 2, b.z);
      o.rotation.set(0, b.yaw, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      mesh.current!.setMatrixAt(i, o.matrix);
      mesh.current!.setColorAt(i, c.set(isNeon ? '#0f1420' : '#d8dfcf'));

      // Top glowing neon rail
      o.position.set(b.x, TRACK.barrierHeight + 0.03, b.z);
      o.updateMatrix();
      rails.current!.setMatrixAt(i, o.matrix);
      const isLeft = i < count;
      rails.current!.setColorAt(i, c.set(isNeon ? (isLeft ? '#00f0ff' : '#ff007f') : '#f2f4ea'));
    });

    mesh.current!.instanceMatrix.needsUpdate = true;
    if (mesh.current!.instanceColor) mesh.current!.instanceColor.needsUpdate = true;
    rails.current!.instanceMatrix.needsUpdate = true;
    if (rails.current!.instanceColor) rails.current!.instanceColor.needsUpdate = true;
  }, [isNeon]);

  return (
    <RigidBody type="fixed" colliders={false}>
      <instancedMesh
        ref={mesh}
        args={[undefined, undefined, blocks.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.75, TRACK.barrierHeight, trackLength / count + 0.45]} />
        <meshStandardMaterial roughness={isNeon ? 0.4 : 0.9} metalness={isNeon ? 0.6 : 0.1} />
      </instancedMesh>
      <instancedMesh ref={rails} args={[undefined, undefined, blocks.length]}>
        <boxGeometry args={[0.22, 0.06, trackLength / count + 0.45]} />
        <meshStandardMaterial
          roughness={0.2}
          emissive={isNeon ? '#ffffff' : '#000000'}
          emissiveIntensity={isNeon ? 1.5 : 0}
          toneMapped={!isNeon}
        />
      </instancedMesh>
      {blocks.map((b, i) => (
        <CuboidCollider
          key={i}
          args={[0.42, TRACK.barrierHeight / 2, (trackLength / count + 0.45) / 2]}
          position={[b.x, TRACK.barrierHeight / 2, b.z]}
          rotation={[0, b.yaw, 0]}
          restitution={0.15}
          friction={0.02}
        />
      ))}
    </RigidBody>
  );
}
