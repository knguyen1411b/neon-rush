import { useLayoutEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Color, InstancedMesh, Object3D, SRGBColorSpace } from 'three';
import { sampleTrack, trackLength } from './trackSpline';
import { TRACK } from '../../core/constants';
import { useRace } from '../../core/store';

export function TrackDetails() {
  const curbs = useRef<InstancedMesh>(null);
  const theme = useRace((s) => s.theme);
  const isNeon = theme === 'neon';

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const c = canvas.getContext('2d')!;
    if (isNeon) {
      c.fillStyle = '#0a0d16';
      c.fillRect(0, 0, 1024, 192);
      c.shadowColor = '#00f0ff';
      c.shadowBlur = 18;
      c.fillStyle = '#00f0ff';
      c.font = 'italic 900 110px Arial';
      c.fillText('NEON', 44, 138);
      c.shadowColor = '#ff007f';
      c.fillStyle = '#ff007f';
      c.fillText('RUSH', 390, 138);
      c.shadowBlur = 0;
      c.fillStyle = '#eaf1df';
      c.font = '700 24px Arial';
      c.fillText('CYBER CIRCUIT', 720, 100);
      c.fillStyle = '#00f0ff';
      c.fillRect(720, 122, 250, 6);
    } else {
      c.fillStyle = '#16271e';
      c.fillRect(0, 0, 1024, 192);
      c.fillStyle = '#d4f596';
      c.font = 'italic 900 122px Arial';
      c.fillText('APEX', 48, 140);
      c.fillStyle = '#eaf1df';
      c.font = '500 27px Arial';
      c.fillText('CIRCUIT RACING', 490, 100);
      c.fillStyle = '#d4f596';
      c.fillRect(490, 127, 420, 6);
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [isNeon]);

  useLayoutEffect(() => {
    const o = new Object3D(),
      c = new Color();
    for (let i = 0; i < 320; i++) {
      const s = sampleTrack(
        ((i % 160) + 0.5) / 160,
        i < 160 ? -(TRACK.width / 2 + 0.48) : TRACK.width / 2 + 0.48,
      );
      o.position.set(s.point.x, 0.07, s.point.z);
      o.rotation.set(0, s.yaw, 0);
      o.updateMatrix();
      curbs.current!.setMatrixAt(i, o.matrix);
      const dayColor = i % 2 ? '#e9e9d2' : '#839d59';
      const neonColor = i % 2 ? '#00f0ff' : '#ff007f';
      curbs.current!.setColorAt(i, c.set(isNeon ? neonColor : dayColor));
    }
    curbs.current!.instanceMatrix.needsUpdate = true;
    if (curbs.current!.instanceColor) curbs.current!.instanceColor.needsUpdate = true;
  }, [isNeon]);

  const start = sampleTrack(0);
  return (
    <>
      <instancedMesh ref={curbs} args={[undefined, undefined, 320]} receiveShadow>
        <boxGeometry args={[0.85, 0.1, trackLength / 160 + 0.02]} />
        <meshStandardMaterial
          roughness={isNeon ? 0.3 : 0.9}
          emissive={isNeon ? '#ffffff' : '#000000'}
          emissiveIntensity={isNeon ? 0.6 : 0}
        />
      </instancedMesh>
      <group position={[start.point.x, 0, start.point.z]} rotation-y={start.yaw}>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * (TRACK.width / 2 + 2), 3, 0]} castShadow>
            <boxGeometry args={[0.5, 6, 0.55]} />
            <meshStandardMaterial color={isNeon ? '#0c121e' : '#243d2e'} />
          </mesh>
        ))}
        <mesh position={[0, 6, 0]} castShadow>
          <boxGeometry args={[TRACK.width + 4.5, 1.8, 0.6]} />
          <meshStandardMaterial color={isNeon ? '#0f1726' : '#1d3427'} />
        </mesh>
        <mesh position={[0, 6, -0.32]} rotation-y={Math.PI}>
          <planeGeometry args={[TRACK.width + 3.4, 1.5]} />
          <meshBasicMaterial map={texture} />
        </mesh>
        <mesh position={[0, 6, 0.32]}>
          <planeGeometry args={[TRACK.width + 3.4, 1.5]} />
          <meshBasicMaterial map={texture} />
        </mesh>
      </group>
      {[0.14, 0.36, 0.61, 0.81].map((u) => {
        const s = sampleTrack(u, 11);
        return (
          <group key={u} position={[s.point.x, 0, s.point.z]} rotation-y={s.yaw + Math.PI / 2}>
            <mesh position={[0, 1.7, 0]} castShadow>
              <boxGeometry args={[8, 1.6, 0.22]} />
              <meshStandardMaterial color={isNeon ? '#0c121e' : '#213a2b'} />
            </mesh>
            <mesh position={[0, 1.7, 0.12]}>
              <planeGeometry args={[7.6, 1.4]} />
              <meshBasicMaterial map={texture} />
            </mesh>
          </group>
        );
      })}
    </>
  );
}
