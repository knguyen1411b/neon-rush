import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Object3D } from 'three';
import { nearestTrack, sampleTrack } from '../Track/trackSpline';
import { useRace } from '../../core/store';

function random(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const rng = random(9081);
const trees = Array.from({ length: 420 }, () => ({
  x: (rng() - 0.5) * 380,
  z: (rng() - 0.5) * 330,
  h: 5 + rng() * 8,
  green: rng(),
})).filter((p) => nearestTrack(p.x, p.z).distance > 17);

const rocks = Array.from({ length: 65 }, () => ({
  x: (rng() - 0.5) * 290,
  z: (rng() - 0.5) * 230,
  s: 1 + rng() * 2.6,
  angle: rng() * 6,
})).filter((p) => nearestTrack(p.x, p.z).distance > 13);

export function Scenery() {
  const trunks = useRef<InstancedMesh>(null),
    leaves = useRef<InstancedMesh>(null),
    stones = useRef<InstancedMesh>(null),
    hills = useRef<InstancedMesh>(null),
    posts = useRef<InstancedMesh>(null);
  const theme = useRace((s) => s.theme);
  const isNeon = theme === 'neon';

  useLayoutEffect(() => {
    const o = new Object3D(),
      c = new Color();
    trees.forEach((t, i) => {
      o.position.set(t.x, t.h * 0.24, t.z);
      o.scale.set(0.3, t.h * 0.48, 0.3);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      trunks.current!.setMatrixAt(i, o.matrix);
      for (let layer = 0; layer < 2; layer++) {
        o.position.y = t.h * (0.5 + layer * 0.23);
        o.scale.set(t.h * (0.23 - layer * 0.04), t.h * 0.65, t.h * (0.23 - layer * 0.04));
        o.updateMatrix();
        leaves.current!.setMatrixAt(i * 2 + layer, o.matrix);
        const dayColor = t.green > 0.5 ? '#4e7254' : '#597c5a';
        const neonColor = t.green > 0.5 ? '#1a2936' : '#231d38';
        leaves.current!.setColorAt(
          i * 2 + layer,
          c.set(isNeon ? neonColor : dayColor).multiplyScalar(1 + layer * 0.1),
        );
      }
    });
    rocks.forEach((r, i) => {
      o.position.set(r.x, r.s * 0.3, r.z);
      o.scale.set(r.s, r.s * 0.65, r.s * 0.8);
      o.rotation.set(0, r.angle, 0.2);
      o.updateMatrix();
      stones.current!.setMatrixAt(i, o.matrix);
      stones.current!.setColorAt(i, c.set(isNeon ? '#161b26' : '#a6b0a0'));
    });
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2,
        radius = 200 + (i % 3) * 20;
      o.position.set(Math.cos(angle) * radius, -9, Math.sin(angle) * radius);
      o.rotation.set(0, angle, 0);
      o.scale.set(60 + (i % 4) * 13, 40 + (i % 3) * 18, 55);
      o.updateMatrix();
      hills.current!.setMatrixAt(i, o.matrix);
      const dayHill = i % 2 ? '#a3b69b' : '#8da68c';
      const neonHill = i % 2 ? '#101726' : '#141224';
      hills.current!.setColorAt(i, c.set(isNeon ? neonHill : dayHill));
    }
    for (let i = 0; i < 80; i++) {
      const s = sampleTrack(i / 80, 11);
      o.position.set(s.point.x, 1.25, s.point.z);
      o.rotation.set(0, s.yaw, 0);
      o.scale.set(1, 1, 1);
      o.updateMatrix();
      posts.current!.setMatrixAt(i, o.matrix);
      posts.current!.setColorAt(i, c.set(isNeon ? (i % 2 ? '#00f0ff' : '#ff007f') : '#708574'));
    }
    for (const m of [trunks, leaves, stones, hills, posts]) {
      m.current!.instanceMatrix.needsUpdate = true;
      if (m.current!.instanceColor) m.current!.instanceColor.needsUpdate = true;
    }
  }, [isNeon]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, trees.length]} castShadow>
        <cylinderGeometry args={[1, 1, 1, 5]} />
        <meshStandardMaterial color="#6d6950" flatShading />
      </instancedMesh>
      <instancedMesh
        ref={leaves}
        args={[undefined, undefined, trees.length * 2]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1, 1, 6]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={stones} args={[undefined, undefined, rocks.length]} castShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#a6b0a0" roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={hills} args={[undefined, undefined, 14]}>
        <sphereGeometry args={[1, 9, 6]} />
        <meshStandardMaterial roughness={1} flatShading />
      </instancedMesh>
      <instancedMesh ref={posts} args={[undefined, undefined, 80]} castShadow>
        <boxGeometry args={[0.1, 2.5, 0.1]} />
        <meshStandardMaterial color="#708574" roughness={0.8} />
      </instancedMesh>
    </group>
  );
}
