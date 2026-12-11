import { Vector3 } from 'three';
import type { RapierRigidBody } from '@react-three/rapier';
import { createLapState } from './raceMachine';
import { gridSpawn } from '../components/Track/trackSpline';
export const makeRacers = () =>
  ['BẠN', 'NOVA', 'BOLT', 'ECHO'].map((name, id) => {
    const s = gridSpawn(id);
    return {
      id,
      name,
      color: ['#d7f58b', '#ee9b5e', '#76bce7', '#d9d9cc'][id],
      position: new Vector3(s.x, 0.6, s.z),
      yaw: s.yaw,
      speed: 0,
      steer: 0,
      u: 0,
      progress: 0,
      lap: createLapState(),
      stuck: 0,
      resets: 0,
      maxDistance: 0,
    };
  });
export const runtime = {
  fx: { marks: 0, smoke: 0, sparks: 0 },
  impactSerial: 0,
  impactPoint: new Vector3(),
  impactAt: -1,
  roadReady: false,
  bodies: new Map<string, RapierRigidBody>(),
  racers: makeRacers(),
  autoDrive: false,
  autoSpeed: 34,
  qaSpeed: 1,
  fps: 0,
  elapsed: 0,
  lap: createLapState(),
  nearestU: 0,
  crash: { pending: false, running: false, elapsed: 0, maxDistance: 0, endSpeed: 0 },
  sensorProbe: { active: false, elapsed: 0, lap: createLapState(), asPlayer: false },
  position: new Vector3(0, 0.6, 0),
  yaw: 0,
  speed: 0,
  steer: 0,
  lateralSpeed: 0,
  reset: 0,
  ticks: 0,
  carRenders: 0,
  drift: false,
  offroad: false,
  boost: 0.6,
  boosting: false,
  boostPadSerial: 0,
  cameraMode: 'chase' as 'chase' | 'hood' | 'close',
  probe: { active: false, elapsed: 0, maxSpeed: 0, maxLateral: 0, maxTilt: 0, done: false },
};
