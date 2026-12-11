import { BufferGeometry, CatmullRomCurve3, Float32BufferAttribute, Vector3 } from 'three';
import { TRACK } from '../../core/constants';
import { TRACK_CONFIGS, type TrackConfig, type TrackId } from './tracks';

export const BARRIER_COUNT = 160;

function createSplineData(config: TrackConfig) {
  const spline = new CatmullRomCurve3(
    config.points.map(([x, z]) => new Vector3(x, 0, z)),
    true,
    'centripetal',
  );
  spline.arcLengthDivisions = 1600;
  const length = spline.getLength();

  function sample(u: number, offset = 0) {
    const w = ((u % 1) + 1) % 1;
    const point = spline.getPointAt(w);
    const tangent = spline.getTangentAt(w);
    const normal = new Vector3(tangent.z, 0, -tangent.x);
    point.addScaledVector(normal, offset);
    return { point, tangent, normal, yaw: Math.atan2(tangent.x, tangent.z) };
  }

  const samples = Array.from({ length: TRACK.segments }, (_, i) => sample(i / TRACK.segments));

  const barriers = [-1, 1].flatMap((side) =>
    Array.from({ length: BARRIER_COUNT }, (_, i) => {
      const s = sample((i + 0.5) / BARRIER_COUNT, side * (TRACK.width / 2 + 1.5));
      return { x: s.point.x, z: s.point.z, yaw: s.yaw };
    }),
  );

  return { spline, length, sample, samples, barriers };
}

const trackDataMap: Record<TrackId, ReturnType<typeof createSplineData>> = {
  alpine: createSplineData(TRACK_CONFIGS.alpine),
  downtown: createSplineData(TRACK_CONFIGS.downtown),
};

export let activeTrackId: TrackId = 'alpine';
let currentData = trackDataMap.alpine;

export let trackSpline = currentData.spline;
export let trackLength = currentData.length;
export let barrierBlocks = currentData.barriers;
export let trackSamples = currentData.samples;

export function switchTrack(id: TrackId) {
  activeTrackId = id;
  currentData = trackDataMap[id] || trackDataMap.alpine;
  trackSpline = currentData.spline;
  trackLength = currentData.length;
  barrierBlocks = currentData.barriers;
  trackSamples = currentData.samples;
  return currentData;
}

export function wrap(u: number) {
  return ((u % 1) + 1) % 1;
}

export function sampleTrack(u: number, offset = 0) {
  return currentData.sample(u, offset);
}

export function nearestTrack(x: number, z: number) {
  let best = Infinity,
    index = 0;
  const samples = currentData.samples;
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i].point;
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < best) {
      best = d;
      index = i;
    }
  }

  // Project onto both adjacent segments for accurate distance/progress on straights.
  let u = index / TRACK.segments;
  for (const next of [-1, 1]) {
    const a = samples[index].point,
      b = samples[(index + next + TRACK.segments) % TRACK.segments].point;
    const dx = b.x - a.x,
      dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
    const distance = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2;
    if (distance < best) {
      best = distance;
      u = wrap((index + next * t) / TRACK.segments);
    }
  }
  return { u, distance: Math.sqrt(best), index };
}

export function gridSpawn(slot: number) {
  const s = currentData.sample(
    1 - (8 + Math.floor(slot / 2) * 6) / currentData.length,
    slot % 2 === 0 ? -2.5 : 2.5,
  );
  return { x: s.point.x, z: s.point.z, yaw: s.yaw };
}

export function makeRibbon(inner: number, outer: number, y = 0.025) {
  const vertices: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= TRACK.segments; i++) {
    for (const offset of [inner, outer]) {
      const p = currentData.sample(i / TRACK.segments, offset).point;
      vertices.push(p.x, y, p.z);
    }
    if (i < TRACK.segments) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
