import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DirectionalLight, Object3D } from 'three';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';
export function Lights() {
  const light = useRef<DirectionalLight>(null),
    target = useRef<Object3D>(null);
  const theme = useRace((s) => s.theme);
  const isNeon = theme === 'neon';

  useFrame(() => {
    if (!light.current || !target.current) return;
    const p = useRace.getState().phase === 'menu' ? { x: 0, z: 0 } : runtime.position;
    light.current.position.set(p.x - 25, 55, p.z - 35);
    target.current.position.set(p.x, 0, p.z);
    target.current.updateMatrixWorld();
    light.current.target = target.current;
  });

  return (
    <>
      <hemisphereLight
        args={[isNeon ? '#203550' : '#e4efee', isNeon ? '#0c101c' : '#8b9970', isNeon ? 1.2 : 1.8]}
      />
      <ambientLight color={isNeon ? '#152538' : '#ffffff'} intensity={isNeon ? 0.45 : 0.35} />
      <object3D ref={target} />
      <directionalLight
        ref={light}
        position={[-25, 55, -35]}
        color={isNeon ? '#95d5ff' : '#fff4ce'}
        intensity={isNeon ? 1.5 : 2.7}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
      />
    </>
  );
}
