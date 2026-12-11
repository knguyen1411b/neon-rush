import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, InstancedMesh, Object3D } from 'three';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';
type Particle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  spark: boolean;
};
export function DrivingEffects() {
  const marks = useRef<InstancedMesh>(null),
    particles = useRef<InstancedMesh>(null);
  const data = useRef(
    Array.from(
      { length: 72 },
      (): Particle => ({ x: 0, y: -20, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, spark: false }),
    ),
  );
  const state = useRef({ mark: 0, particle: 0, epoch: -1, elapsed: 0, impact: -1 });
  const object = useRef(new Object3D()),
    color = useRef(new Color());
  useFrame((_, delta) => {
    if (!marks.current || !particles.current) return;
    const dt = Math.min(delta, 0.05),
      s = state.current,
      o = object.current;
    if (s.epoch !== runtime.reset) {
      s.epoch = runtime.reset;
      s.mark = 0;
      for (let i = 0; i < 240; i++) {
        o.position.set(0, -20, 0);
        o.scale.setScalar(0);
        o.updateMatrix();
        marks.current.setMatrixAt(i, o.matrix);
      }
      for (const p of data.current) p.life = 0;
      marks.current.instanceMatrix.needsUpdate = true;
    }
    const emit = (spark: boolean, i: number) => {
      if (spark) runtime.fx.sparks++;
      else runtime.fx.smoke++;
      const p = data.current[s.particle++ % 72],
        angle = (i * 2.399 + runtime.elapsed) * 1.4;
      p.x = spark ? runtime.impactPoint.x : runtime.position.x - Math.sin(runtime.yaw) * 1.6;
      p.z = spark ? runtime.impactPoint.z : runtime.position.z - Math.cos(runtime.yaw) * 1.6;
      p.y = spark ? 0.35 : 0.3;
      p.vx = Math.cos(angle) * (spark ? 4 : 0.8);
      p.vz = Math.sin(angle) * (spark ? 4 : 0.8);
      p.vy = spark ? 2 + Math.sin(i) * 1.2 : 0.7;
      p.life = p.max = spark ? 0.5 : 0.85;
      p.spark = spark;
    };
    if (useRace.getState().phase === 'racing') {
      s.elapsed += dt;
      if (runtime.drift && s.elapsed > 0.06) {
        s.elapsed = 0;
        for (const side of [-1, 1]) {
          runtime.fx.marks++;
          o.position.set(
            runtime.position.x - Math.sin(runtime.yaw) * 1.3 + Math.cos(runtime.yaw) * side * 0.9,
            0.055,
            runtime.position.z - Math.cos(runtime.yaw) * 1.3 - Math.sin(runtime.yaw) * side * 0.9,
          );
          o.rotation.set(0, runtime.yaw, 0);
          o.scale.set(1, 1, 1);
          o.updateMatrix();
          marks.current.setMatrixAt(s.mark++ % 240, o.matrix);
        }
        marks.current.instanceMatrix.needsUpdate = true;
        emit(false, 0);
        emit(false, 1);
      }
      if (runtime.boosting && s.elapsed > 0.04) {
        s.elapsed = 0;
        emit(true, 0);
        emit(true, 1);
      }
      if (s.impact !== runtime.impactSerial) {
        s.impact = runtime.impactSerial;
        if (runtime.impactSerial > 0) for (let i = 0; i < 18; i++) emit(true, i);
      }
    }
    for (let i = 0; i < 72; i++) {
      const p = data.current[i];
      p.life -= dt;
      if (p.life > 0) {
        p.x += p.vx * dt;
        p.z += p.vz * dt;
        p.y += p.vy * dt;
        if (p.spark) p.vy -= 7 * dt;
        const t = p.life / p.max;
        o.position.set(p.x, Math.max(0.08, p.y), p.z);
        o.scale.setScalar(p.spark ? 0.05 * t : (1 - t) * 0.7 + 0.13);
        color.current.set(p.spark ? '#ffd183' : '#a6b19f');
        particles.current.setColorAt(i, color.current);
      } else {
        o.position.set(0, -20, 0);
        o.scale.setScalar(0);
      }
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      particles.current.setMatrixAt(i, o.matrix);
    }
    particles.current.instanceMatrix.needsUpdate = true;
    if (particles.current.instanceColor) particles.current.instanceColor.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={marks} args={[undefined, undefined, 240]} frustumCulled={false}>
        <boxGeometry args={[0.16, 0.008, 0.75]} />
        <meshBasicMaterial color="#1a231d" transparent opacity={0.35} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={particles} args={[undefined, undefined, 72]} frustumCulled={false}>
        <sphereGeometry args={[1, 5, 3]} />
        <meshBasicMaterial transparent opacity={0.4} depthWrite={false} toneMapped={false} />
      </instancedMesh>
    </>
  );
}
