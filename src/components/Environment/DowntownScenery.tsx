import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, InstancedMesh, Object3D } from 'three';
import { nearestTrack, sampleTrack } from '../Track/trackSpline';

function random(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

const rng = random(54321);

// Generate skyscrapers placed safely away from the road
const buildingPositions = Array.from({ length: 95 }, () => {
  const angle = rng() * Math.PI * 2;
  const radius = 60 + rng() * 140;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const h = 28 + rng() * 55;
  const w = 12 + rng() * 16;
  const d = 12 + rng() * 16;
  return { x, z, h, w, d, neonColor: rng() > 0.5 ? '#00f0ff' : '#ff007f' };
}).filter((b) => nearestTrack(b.x, b.z).distance > 19);

export function DowntownScenery() {
  const towers = useRef<InstancedMesh>(null);
  const windows = useRef<InstancedMesh>(null);
  const antennas = useRef<InstancedMesh>(null);
  const streetlamps = useRef<InstancedMesh>(null);

  const count = buildingPositions.length;

  useLayoutEffect(() => {
    const o = new Object3D();
    const c = new Color();

    // Buildings
    buildingPositions.forEach((b, i) => {
      o.position.set(b.x, b.h / 2, b.z);
      o.scale.set(b.w, b.h, b.d);
      o.rotation.set(0, (i % 4) * (Math.PI / 8), 0);
      o.updateMatrix();
      towers.current!.setMatrixAt(i, o.matrix);
      const shade = (i % 3) * 0.04;
      towers.current!.setColorAt(i, c.set('#0b101d').offsetHSL(0, 0, shade));

      // Window glowing layer
      o.position.set(b.x, b.h * 0.55, b.z);
      o.scale.set(b.w + 0.1, b.h * 0.75, b.d + 0.1);
      o.updateMatrix();
      windows.current!.setMatrixAt(i, o.matrix);
      windows.current!.setColorAt(i, c.set(b.neonColor));

      // Rooftop antenna
      o.position.set(b.x, b.h + 4, b.z);
      o.scale.set(0.4, 8, 0.4);
      o.updateMatrix();
      antennas.current!.setMatrixAt(i, o.matrix);
    });

    // Streetlamps along the track
    for (let i = 0; i < 70; i++) {
      const s = sampleTrack(i / 70, 11);
      o.position.set(s.point.x, 2.5, s.point.z);
      o.rotation.set(0, s.yaw, 0);
      o.scale.set(0.2, 5, 0.2);
      o.updateMatrix();
      streetlamps.current!.setMatrixAt(i, o.matrix);
      streetlamps.current!.setColorAt(i, c.set(i % 2 ? '#00f0ff' : '#ff007f'));
    }

    towers.current!.instanceMatrix.needsUpdate = true;
    if (towers.current!.instanceColor) towers.current!.instanceColor.needsUpdate = true;
    windows.current!.instanceMatrix.needsUpdate = true;
    if (windows.current!.instanceColor) windows.current!.instanceColor.needsUpdate = true;
    antennas.current!.instanceMatrix.needsUpdate = true;
    streetlamps.current!.instanceMatrix.needsUpdate = true;
    if (streetlamps.current!.instanceColor) streetlamps.current!.instanceColor.needsUpdate = true;
  }, [count]);

  const bridgeLocations = useMemo(() => [0.24, 0.72], []);

  return (
    <group>
      {/* Skyscraper towers */}
      <instancedMesh ref={towers} args={[undefined, undefined, count]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.3} metalness={0.7} />
      </instancedMesh>

      {/* Cyberpunk Window Grid Glow */}
      <instancedMesh ref={windows} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          roughness={0.2}
          emissive="#ffffff"
          emissiveIntensity={1.2}
          toneMapped={false}
          wireframe
        />
      </instancedMesh>

      {/* Rooftop antennas */}
      <instancedMesh ref={antennas} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[1, 1, 1, 4]} />
        <meshStandardMaterial color="#ff0055" emissive="#ff0055" emissiveIntensity={2} />
      </instancedMesh>

      {/* Cyber Streetlamps */}
      <instancedMesh ref={streetlamps} args={[undefined, undefined, 70]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial emissive="#ffffff" emissiveIntensity={2.5} toneMapped={false} />
      </instancedMesh>

      {/* Overhead Cyber Sky-Bridges */}
      {bridgeLocations.map((u, i) => {
        const s = sampleTrack(u);
        return (
          <group
            key={i}
            position={[s.point.x, 6.5, s.point.z]}
            rotation={[0, s.yaw + Math.PI / 2, 0]}
          >
            {/* Bridge arch span */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[22, 2.2, 5]} />
              <meshStandardMaterial color="#0b121e" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Glowing neon edge rails */}
            {[-1.2, 1.2].map((yOffset) => (
              <mesh key={yOffset} position={[0, yOffset, 2.55]}>
                <boxGeometry args={[22, 0.25, 0.15]} />
                <meshStandardMaterial
                  color="#00f0ff"
                  emissive="#00f0ff"
                  emissiveIntensity={2}
                  toneMapped={false}
                />
              </mesh>
            ))}
            {/* Hologram Sign */}
            <mesh position={[0, 0, 2.6]}>
              <boxGeometry args={[14, 1.4, 0.1]} />
              <meshStandardMaterial
                color="#ff007f"
                emissive="#ff007f"
                emissiveIntensity={1.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
