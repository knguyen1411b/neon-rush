import { describe, it, expect } from 'vitest';
import {
  bestLap,
  createLapState,
  passCheckpoint,
  raceProgress,
  crossedCheckpoint,
} from './raceMachine';
describe('ordered checkpoints', () => {
  it('counts a forward center-plane crossing despite instantaneous contact velocity', () => {
    expect(
      crossedCheckpoint(
        { x: 1, z: -0.4 },
        { x: 1, z: 0.3 },
        { x: 0, z: 0 },
        { x: 0, z: 1 },
        { x: 1, z: 0 },
        8,
      ),
    ).toBe(true);
  });
  it('rejects reverse, near-side bounce and crossing outside sensor width', () => {
    const p = { x: 0, z: 0 },
      t = { x: 0, z: 1 },
      n = { x: 1, z: 0 };
    expect(crossedCheckpoint({ x: 0, z: 1 }, { x: 0, z: -1 }, p, t, n, 8)).toBe(false);
    expect(crossedCheckpoint({ x: 0, z: -1 }, { x: 0, z: -0.1 }, p, t, n, 8)).toBe(false);
    expect(crossedCheckpoint({ x: 9, z: -1 }, { x: 9, z: 1 }, p, t, n, 8)).toBe(false);
  });
  it('keeps the grid behind the start and ranks laps ahead of sector progress', () => {
    const s = createLapState();
    expect(raceProgress(s, 0.98)).toBeLessThan(0);
    let n = s;
    for (let i = 1; i < 24; i++) n = passCheckpoint(n, i, 1, i);
    n = passCheckpoint(n, 0, 1, 30);
    expect(raceProgress(n, 0.01)).toBeGreaterThan(raceProgress(s, 0.99));
  });
  it('counts a lap only after every checkpoint in order', () => {
    let s = createLapState();
    for (let i = 1; i < 24; i++) s = passCheckpoint(s, i, 1, i);
    s = passCheckpoint(s, 0, 1, 30);
    expect(s.completedLaps).toBe(1);
    expect(s.lapTimes).toEqual([30]);
  });
  it('rejects shortcuts and missing checkpoints', () => {
    let s = createLapState();
    s = passCheckpoint(s, 1, 1, 1);
    s = passCheckpoint(s, 3, 1, 3);
    s = passCheckpoint(s, 0, 1, 5);
    expect(s.completedLaps).toBe(0);
    expect(s.nextCheckpoint).toBe(2);
  });
  it('rejects reverse crossings and duplicate sensors', () => {
    const s = createLapState();
    expect(passCheckpoint(s, 1, -1, 5)).toBe(s);
    const next = passCheckpoint(s, 1, 1, 5);
    expect(passCheckpoint(next, 1, 1, 6)).toBe(next);
  });
  it('finishes exactly three laps and keeps best lap', () => {
    let s = createLapState(10);
    for (let lap = 0; lap < 3; lap++) {
      for (let i = 1; i < 24; i++) s = passCheckpoint(s, i, 1, 10 + lap * 30 + i);
      s = passCheckpoint(s, 0, 1, 40 + lap * 30);
    }
    expect(s.finishedAt).toBe(100);
    expect(s.completedLaps).toBe(3);
    expect(bestLap(s)).toBe(30);
    expect(passCheckpoint(s, 1, 1, 110)).toBe(s);
  });
  it('clean restart and bounded ranking after a shortcut', () => {
    const s = createLapState(200);
    expect(s.lapTimes).toEqual([]);
    expect(raceProgress(s, 0.8)).toBeLessThanOrEqual(1 / 24);
    expect(bestLap(s)).toBeNull();
  });
});
