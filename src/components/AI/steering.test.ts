import { describe, it, expect } from 'vitest';
import { angleDifference, lookAhead, steering, trafficControl } from './steering';
describe('AI pure pursuit', () => {
  it('ignores finished cars so they cannot block the finish', () => {
    expect(
      trafficControl(
        { x: 0, z: 0, yaw: 0 },
        [{ id: 1, position: { x: 0, z: 4 }, speed: 0, lap: { finishedAt: 100 } }],
        0,
        0.04,
        0,
        25,
      ),
    ).toEqual({ lane: 0, pace: 25 });
  });
  it('follows through bends and overtakes only on straights', () => {
    const cars = [{ id: 1, position: { x: 0, z: 5 }, speed: 10, lap: { finishedAt: null } }];
    const pose = { x: 0, z: 0, yaw: 0 };
    expect(trafficControl(pose, cars, 0, 0.04, 0, 25)).toEqual({ lane: 0, pace: 10 });
    expect(trafficControl(pose, cars, 0, 0, 0, 25).lane).toBeLessThan(0);
  });
  const pose = { x: 0, z: 0, yaw: 0, speed: 20 };
  it('looks farther ahead as speed increases', () =>
    expect(lookAhead(35)).toBeGreaterThan(lookAhead(10)));
  it('holds a straight and turns toward the target', () => {
    expect(steering(pose, { x: 0, z: 20 }, 0, 30).steer).toBe(0);
    expect(steering(pose, { x: 10, z: 20 }, 0, 30).steer).toBeGreaterThan(0);
    expect(steering(pose, { x: -10, z: 20 }, 0, 30).steer).toBeLessThan(0);
  });
  it('slows before tight corners', () =>
    expect(steering(pose, { x: 0, z: 20 }, 0.08, 30).throttle).toBeLessThan(
      steering(pose, { x: 0, z: 20 }, 0, 30).throttle,
    ));
  it('wraps heading at the pi seam and bounds steering', () => {
    expect(Math.abs(angleDifference(-Math.PI + 0.1, Math.PI - 0.1))).toBeCloseTo(0.2);
    expect(Math.abs(steering(pose, { x: 1, z: 0 }, 0, 30).steer)).toBeLessThanOrEqual(1);
  });
});
