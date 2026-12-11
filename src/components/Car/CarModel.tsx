import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';
import type { CarId } from '../../core/cars';
import { cabinGeometry } from './carGeometry';

export function CarModel({
  color,
  player = false,
  slot = 0,
  carId,
}: {
  color?: string;
  player?: boolean;
  slot?: number;
  carId?: CarId;
}) {
  const model = useRef<Group>(null),
    chassis = useRef<Group>(null),
    flames = useRef<Group>(null),
    frontLeft = useRef<Group>(null),
    frontRight = useRef<Group>(null);
  const wheelMeshes = useRef<(Group | null)[]>([]);
  const lastSpeed = useRef(0);
  const steerAngle = useRef(0);

  const cabin = useMemo(cabinGeometry, []);
  const theme = useRace((s) => s.theme);
  const isNeon = theme === 'neon';
  const playerCar = useRace((s) => s.car);
  const playerColor = useRace((s) => s.carColor);

  // Assign distinct car models
  const currentCarId: CarId =
    carId || (player ? playerCar : slot === 1 ? 'phantom' : slot === 2 ? 'titan' : 'apex-gt');
  const activeColor = color || (player ? playerColor : '#d7f58b');

  useFrame((_, dt) => {
    if (model.current)
      model.current.visible = slot === 0 || runtime.racers[slot].lap.finishedAt === null;

    const speed = player ? runtime.speed : runtime.racers[slot].speed;
    const currentSteer = player ? runtime.steer : runtime.racers[slot].steer;
    const lateral = player ? runtime.lateralSpeed : speed * currentSteer * 0.4;

    // Rolling animation for wheels
    wheelMeshes.current.forEach((w) => {
      if (w) w.rotation.x += (speed * dt) / 0.34;
    });

    // Front-wheel steering yaw
    const targetSteer = currentSteer * 0.44;
    steerAngle.current += (targetSteer - steerAngle.current) * (1 - Math.exp(-18 * dt));
    if (frontLeft.current) frontLeft.current.rotation.y = steerAngle.current;
    if (frontRight.current) frontRight.current.rotation.y = steerAngle.current;

    // Chassis suspension dynamics: Roll & Pitch
    if (chassis.current) {
      const accel = (speed - lastSpeed.current) / Math.max(0.001, dt);
      lastSpeed.current = speed;
      const targetRoll = -Math.max(-0.07, Math.min(0.07, lateral * 0.012));
      const targetPitch = Math.max(-0.045, Math.min(0.045, accel * 0.002));
      chassis.current.rotation.z +=
        (targetRoll - chassis.current.rotation.z) * (1 - Math.exp(-12 * dt));
      chassis.current.rotation.x +=
        (targetPitch - chassis.current.rotation.x) * (1 - Math.exp(-12 * dt));
    }

    if (flames.current) {
      const boosting = player && runtime.boosting;
      flames.current.visible = boosting;
      if (boosting) {
        const flicker = 0.85 + Math.random() * 0.45;
        flames.current.scale.set(1, 1, flicker);
      }
    }
  });

  const underglowColor = player ? (isNeon ? activeColor : '#d7f58b') : activeColor;

  return (
    <group ref={model}>
      <group ref={chassis}>
        {/* Main Body */}
        <mesh castShadow position={[0, 0.12, 0]}>
          <boxGeometry
            args={
              currentCarId === 'titan'
                ? [1.95, 0.52, 4.0]
                : currentCarId === 'phantom'
                  ? [1.82, 0.44, 3.85]
                  : [1.85, 0.48, 3.9]
            }
          />
          <meshStandardMaterial
            color={activeColor}
            roughness={isNeon ? 0.25 : 0.35}
            metalness={isNeon ? 0.6 : 0.25}
          />
        </mesh>

        {/* Cabin */}
        <mesh
          castShadow
          geometry={cabin}
          scale={currentCarId === 'titan' ? [1.02, 1.05, 1.0] : [1, 1, 1]}
        >
          <meshStandardMaterial color="#1a252f" roughness={0.15} metalness={0.7} />
        </mesh>

        {/* Roof detail */}
        <mesh position={[0, 0.84, -0.35]}>
          <boxGeometry args={[1.23, 0.055, 0.95]} />
          <meshStandardMaterial color={activeColor} />
        </mesh>

        {/* Hood stripe / accent */}
        <mesh position={[0, 0.44, 1.25]}>
          <boxGeometry args={[0.28, 0.03, 1.3]} />
          <meshStandardMaterial color="#1c2420" />
        </mesh>

        {/* TITAN MUSCLE SPECIAL: Supercharger Blower Scoop */}
        {currentCarId === 'titan' && (
          <group position={[0, 0.46, 0.95]}>
            <mesh castShadow>
              <boxGeometry args={[0.62, 0.22, 0.75]} />
              <meshStandardMaterial color="#0e1318" metalness={0.9} roughness={0.15} />
            </mesh>
            {/* Dual intake butterfly valves */}
            {[-0.16, 0.16].map((x) => (
              <mesh key={x} position={[x, 0.02, 0.38]} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.09, 0.09, 0.03, 12]} />
                <meshStandardMaterial color="#ff0044" emissive="#ff0044" emissiveIntensity={0.8} />
              </mesh>
            ))}
          </group>
        )}

        {/* PHANTOM DRIFT SPECIAL: Low-slung Widebody Splitter & Front Canards */}
        {currentCarId === 'phantom' && (
          <group>
            {/* Extended front track splitter */}
            <mesh position={[0, -0.1, 2.05]}>
              <boxGeometry args={[2.08, 0.04, 0.32]} />
              <meshStandardMaterial color="#0c1117" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Dual bumper canards */}
            {[-0.95, 0.95].map((x) => (
              <mesh
                key={x}
                position={[x, 0.08, 1.82]}
                rotation={[0, x > 0 ? -0.4 : 0.4, x > 0 ? -0.2 : 0.2]}
              >
                <boxGeometry args={[0.26, 0.02, 0.22]} />
                <meshStandardMaterial color="#ff007f" emissive="#ff007f" emissiveIntensity={1} />
              </mesh>
            ))}
            {/* Side ground aero skirts */}
            {[-1.02, 1.02].map((x) => (
              <mesh key={x} position={[x, -0.08, 0]}>
                <boxGeometry args={[0.08, 0.04, 2.8]} />
                <meshStandardMaterial color="#0c1117" />
              </mesh>
            ))}
          </group>
        )}

        {/* REAR SPOILER / WING */}
        {currentCarId === 'phantom' ? (
          // High-mount Swan-Neck GT Drift Wing
          <group position={[0, 0.85, -1.82]}>
            <mesh castShadow>
              <boxGeometry args={[2.32, 0.08, 0.45]} />
              <meshStandardMaterial color="#0a0f16" metalness={0.8} roughness={0.2} />
            </mesh>
            {/* Endplates */}
            {[-1.16, 1.16].map((x) => (
              <mesh key={x} position={[x, 0.05, 0]}>
                <boxGeometry args={[0.04, 0.28, 0.48]} />
                <meshStandardMaterial color="#ff007f" emissive="#ff007f" emissiveIntensity={1.2} />
              </mesh>
            ))}
            {/* Tall swan-neck uprights */}
            {[-0.55, 0.55].map((x) => (
              <mesh key={x} position={[x, -0.32, 0]}>
                <boxGeometry args={[0.06, 0.65, 0.14]} />
                <meshStandardMaterial color="#0a0f16" metalness={0.9} />
              </mesh>
            ))}
          </group>
        ) : currentCarId === 'titan' ? (
          // Muscular Ducktail spoiler
          <group position={[0, 0.48, -1.88]}>
            <mesh castShadow rotation-x={0.35}>
              <boxGeometry args={[1.92, 0.18, 0.15]} />
              <meshStandardMaterial color="#0c1118" metalness={0.7} />
            </mesh>
          </group>
        ) : (
          // Apex GT Aerodynamic Sport Wing
          <group>
            <mesh position={[0, 0.55, -1.75]}>
              <boxGeometry args={[2.1, 0.12, 0.38]} />
              <meshStandardMaterial color="#17201d" />
            </mesh>
            {[-0.62, 0.62].map((x) => (
              <mesh key={x} position={[x, 0.36, -1.75]}>
                <boxGeometry args={[0.08, 0.33, 0.12]} />
                <meshStandardMaterial color="#1c2a23" />
              </mesh>
            ))}
          </group>
        )}

        {/* Front & Rear Bumpers */}
        <mesh position={[0, -0.07, 1.97]}>
          <boxGeometry args={[1.96, 0.11, 0.18]} />
          <meshStandardMaterial color="#17261d" />
        </mesh>
        {[-0.25, 0.25].map((x) => (
          <mesh key={x} position={[x, 0.365, 1.13]}>
            <boxGeometry args={[0.12, 0.014, 1.5]} />
            <meshStandardMaterial color="#1a2e22" />
          </mesh>
        ))}

        {/* Ground Contact Shadow */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.4, 0]}>
          <planeGeometry args={[2.3, 4.3]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.25} depthWrite={false} />
        </mesh>

        {/* Neon Underglow LED */}
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.34, 0]}>
          <planeGeometry args={[2.1, 3.8]} />
          <meshBasicMaterial
            color={underglowColor}
            transparent
            opacity={isNeon ? 0.75 : 0.2}
            depthWrite={false}
          />
        </mesh>
        {isNeon && (
          <pointLight
            position={[0, -0.2, 0]}
            color={underglowColor}
            intensity={player ? 2.5 : 1.2}
            distance={4.5}
          />
        )}

        {/* Headlights and Taillights */}
        {[-0.64, 0.64].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.17, 1.96]}>
              <boxGeometry args={[0.46, 0.12, 0.04]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#bdf5ff"
                emissiveIntensity={isNeon ? 2.5 : 1.5}
              />
            </mesh>
            <mesh position={[x, 0.15, -1.96]}>
              <boxGeometry args={[0.48, 0.13, 0.04]} />
              <meshStandardMaterial color="#ee493e" emissive="#ee493e" emissiveIntensity={1.2} />
            </mesh>
            {/* Headlight beam cones at night */}
            {isNeon && (
              <mesh position={[x, 0.1, 3.4]} rotation-x={Math.PI / 2}>
                <coneGeometry args={[0.65, 3.2, 8, 1, true]} />
                <meshBasicMaterial color="#bdf5ff" transparent opacity={0.12} depthWrite={false} />
              </mesh>
            )}
          </group>
        ))}

        {/* Nitro Boost Exhaust Flames */}
        <group ref={flames} visible={false}>
          {(currentCarId === 'titan' ? [-0.62, -0.38, 0.38, 0.62] : [-0.48, 0.48]).map((x) => (
            <group key={x} position={[x, 0.12, -2.1]}>
              {/* Inner flame core */}
              <mesh rotation-x={-Math.PI / 2}>
                <coneGeometry args={[0.16, 0.75, 8]} />
                <meshBasicMaterial color="#00f0ff" />
              </mesh>
              {/* Outer flame glow */}
              <mesh rotation-x={-Math.PI / 2} position={[0, 0, -0.15]}>
                <coneGeometry args={[0.26, 1.1, 8]} />
                <meshBasicMaterial color="#ff007f" transparent opacity={0.65} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Rear Wheels (No steering pivot) */}
      {[-1, 1].map((x, i) => (
        <group key={`rear-${x}`} position={[x, -0.13, -1.25]}>
          <group ref={(el) => (wheelMeshes.current[i] = el)}>
            <mesh rotation-z={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.34, 0.34, 0.24, 12]} />
              <meshStandardMaterial color="#141a1e" roughness={0.9} />
            </mesh>
            <mesh rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.19, 0.19, 0.25, 8]} />
              <meshStandardMaterial
                color={isNeon ? activeColor : '#9ba6a0'}
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Front Wheels (With dynamic steering yaw pivot) */}
      <group ref={frontLeft} position={[-1, -0.13, 1.25]}>
        <group ref={(el) => (wheelMeshes.current[2] = el)}>
          <mesh rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.24, 12]} />
            <meshStandardMaterial color="#141a1e" roughness={0.9} />
          </mesh>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.19, 0.19, 0.25, 8]} />
            <meshStandardMaterial
              color={isNeon ? activeColor : '#9ba6a0'}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>

      <group ref={frontRight} position={[1, -0.13, 1.25]}>
        <group ref={(el) => (wheelMeshes.current[3] = el)}>
          <mesh rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.34, 0.34, 0.24, 12]} />
            <meshStandardMaterial color="#141a1e" roughness={0.9} />
          </mesh>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.19, 0.19, 0.25, 8]} />
            <meshStandardMaterial
              color={isNeon ? activeColor : '#9ba6a0'}
              metalness={0.9}
              roughness={0.2}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
