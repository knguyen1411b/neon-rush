export type RacePhase = 'menu' | 'countdown' | 'racing' | 'finished';
export function crossedCheckpoint(
  from: { x: number; z: number },
  to: { x: number; z: number },
  center: { x: number; z: number },
  tangent: { x: number; z: number },
  normal: { x: number; z: number },
  halfWidth: number,
) {
  const before = (from.x - center.x) * tangent.x + (from.z - center.z) * tangent.z;
  const after = (to.x - center.x) * tangent.x + (to.z - center.z) * tangent.z;
  if (before >= 0 || after < 0 || after <= before) return false;
  const t = -before / (after - before),
    x = from.x + (to.x - from.x) * t,
    z = from.z + (to.z - from.z) * t;
  return Math.abs((x - center.x) * normal.x + (z - center.z) * normal.z) <= halfWidth;
}
export function transition(phase: RacePhase, event: 'start' | 'go' | 'finish' | 'menu'): RacePhase {
  if (event === 'menu') return 'menu';
  if (event === 'start' && (phase === 'menu' || phase === 'finished')) return 'countdown';
  if (event === 'go' && phase === 'countdown') return 'racing';
  if (event === 'finish' && phase === 'racing') return 'finished';
  return phase;
}
export interface LapState {
  completedLaps: number;
  nextCheckpoint: number;
  passed: number;
  lapTimes: number[];
  startedAt: number;
  lastLapAt: number;
  finishedAt: number | null;
}
export function createLapState(now = 0): LapState {
  return {
    completedLaps: 0,
    nextCheckpoint: 1,
    passed: 0,
    lapTimes: [],
    startedAt: now,
    lastLapAt: now,
    finishedAt: null,
  };
}
export function passCheckpoint(
  state: LapState,
  index: number,
  direction: number,
  now: number,
  count = 24,
  laps = 3,
): LapState {
  if (
    state.finishedAt !== null ||
    direction <= 0 ||
    index !== state.nextCheckpoint ||
    now < state.lastLapAt
  )
    return state;
  if (index !== 0)
    return { ...state, nextCheckpoint: (index + 1) % count, passed: state.passed + 1 };
  const completedLaps = state.completedLaps + 1;
  return {
    ...state,
    completedLaps,
    nextCheckpoint: 1,
    passed: state.passed + 1,
    lapTimes: [...state.lapTimes, now - state.lastLapAt],
    lastLapAt: now,
    finishedAt: completedLaps >= laps ? now : null,
  };
}
export const bestLap = (state: LapState) =>
  state.lapTimes.length ? Math.min(...state.lapTimes) : null;
export function raceProgress(state: LapState, u: number, count = 24) {
  if (state.passed === 0 && u > 0.75) return u - 1;
  if (state.finishedAt !== null) return state.completedLaps;
  const sector = (state.nextCheckpoint - 1 + count) % count;
  // A skipped sensor cannot improve rank by more than the current sector.
  const partial = Math.max(0, Math.min(1, u * count - sector));
  return (state.passed + partial) / count;
}
