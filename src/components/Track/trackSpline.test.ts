import { describe, it, expect } from 'vitest';
import {
  gridSpawn,
  nearestTrack,
  sampleTrack,
  trackLength,
  trackSpline,
  switchTrack,
  wrap,
} from './trackSpline';
import { CARS } from '../../core/cars';

describe('closed racing spline', () => {
  it('keeps curve radius safely wider than the road half width', () => {
    let max = 0;
    for (let i = 0; i < 400; i++) {
      const a = sampleTrack(i / 400).yaw,
        b = sampleTrack((i + 1) / 400).yaw;
      const d = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
      max = Math.max(max, d / (trackLength / 400));
    }
    expect(max).toBeLessThan(0.08);
  });
  it('closes smoothly and wraps negative parameters', () => {
    expect(trackSpline.getPointAt(0).distanceTo(trackSpline.getPointAt(1))).toBeLessThan(0.001);
    expect(wrap(-0.1)).toBeCloseTo(0.9);
    expect(trackLength).toBeGreaterThan(400);
  });
  it('finds distance and progress on both sides of the line', () => {
    for (const u of [0.05, 0.3, 0.6, 0.9]) {
      const p = sampleTrack(u, 3).point;
      const n = nearestTrack(p.x, p.z);
      expect(n.distance).toBeCloseTo(3, 0);
      expect(n.u).toBeCloseTo(u, 2);
    }
  });
  it('has four separated grid slots on the road', () => {
    const grid = [0, 1, 2, 3].map(gridSpawn);
    for (let i = 0; i < grid.length; i++) {
      expect(nearestTrack(grid[i].x, grid[i].z).distance).toBeLessThan(3);
      for (let j = i + 1; j < grid.length; j++)
        expect(Math.hypot(grid[i].x - grid[j].x, grid[i].z - grid[j].z)).toBeGreaterThan(4.5);
    }
  });
  it('supports Downtown Circuit track switching', () => {
    const dt = switchTrack('downtown');
    expect(dt.length).toBeGreaterThan(550);
    expect(trackLength).toBeGreaterThan(550);

    let maxCurvature = 0;
    for (let i = 0; i < 400; i++) {
      const a = sampleTrack(i / 400).yaw,
        b = sampleTrack((i + 1) / 400).yaw;
      const d = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a)));
      maxCurvature = Math.max(maxCurvature, d / (trackLength / 400));
    }
    expect(maxCurvature).toBeLessThan(0.08);

    // Switch back to alpine to preserve baseline
    const alp = switchTrack('alpine');
    expect(alp.length).toBeLessThan(500);
  });
  it('has 3 valid car configurations in the garage', () => {
    expect(Object.keys(CARS)).toEqual(['apex-gt', 'phantom', 'titan']);
    expect(CARS['phantom'].nitroChargeRate).toBeGreaterThan(CARS['apex-gt'].nitroChargeRate);
    expect(CARS['titan'].maxSpeed).toBeGreaterThan(CARS['apex-gt'].maxSpeed);
  });
});
