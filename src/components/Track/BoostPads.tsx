import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MeshStandardMaterial } from 'three';
import { sampleTrack } from './trackSpline';
import { TRACK } from '../../core/constants';
import { TRACK_CONFIGS } from './tracks';
import { useRace } from '../../core/store';

export function BoostPads() {
  const materials = useRef<MeshStandardMaterial[]>([]);
  const group = useRef<Group>(null);
  const theme = useRace((s) => s.theme);
  const track = useRace((s) => s.track);
  const pads = TRACK_CONFIGS[track]?.boostPads || TRACK.boostPads;

  useFrame(({ clock }) => {
    const pulse = 1.5 + Math.sin(clock.getElapsedTime() * 8) * 0.8;
    materials.current.forEach((mat) => {
      if (mat) mat.emissiveIntensity = pulse;
    });
  });

  return (
    <group ref={group}>
      {pads.map((u, padIndex) => {
        const s = sampleTrack(u);
        return (
          <group key={padIndex} position={[s.point.x, 0.045, s.point.z]} rotation={[0, s.yaw, 0]}>
            {/* Base platform */}
            <mesh receiveShadow>
              <boxGeometry args={[4.2, 0.02, 6.8]} />
              <meshStandardMaterial color="#0c131a" roughness={0.4} metalness={0.8} />
            </mesh>

            {/* Glowing Neon Chevrons */}
            {[-1.8, 0, 1.8].map((offsetZ, i) => (
              <group key={i} position={[0, 0.02, offsetZ]}>
                {/* Left chevron bar */}
                <mesh position={[-0.85, 0, 0]} rotation={[0, 0.65, 0]}>
                  <boxGeometry args={[1.7, 0.03, 0.42]} />
                  <meshStandardMaterial
                    ref={(el) => {
                      if (el) materials.current[padIndex * 6 + i * 2] = el;
                    }}
                    color={theme === 'neon' ? '#00f0ff' : '#d4f596'}
                    emissive={theme === 'neon' ? '#00f0ff' : '#b2ea50'}
                    emissiveIntensity={1.8}
                    toneMapped={false}
                  />
                </mesh>
                {/* Right chevron bar */}
                <mesh position={[0.85, 0, 0]} rotation={[0, -0.65, 0]}>
                  <boxGeometry args={[1.7, 0.03, 0.42]} />
                  <meshStandardMaterial
                    ref={(el) => {
                      if (el) materials.current[padIndex * 6 + i * 2 + 1] = el;
                    }}
                    color={theme === 'neon' ? '#00f0ff' : '#d4f596'}
                    emissive={theme === 'neon' ? '#00f0ff' : '#b2ea50'}
                    emissiveIntensity={1.8}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            ))}

            {/* Edge neon border strips */}
            {[-2.05, 2.05].map((x, i) => (
              <mesh key={i} position={[x, 0.025, 0]}>
                <boxGeometry args={[0.15, 0.03, 6.6]} />
                <meshStandardMaterial
                  color="#ff007f"
                  emissive="#ff007f"
                  emissiveIntensity={1.5}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}
