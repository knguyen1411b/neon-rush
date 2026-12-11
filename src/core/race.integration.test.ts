import { beforeAll, describe, it, expect } from 'vitest';
import { mkdirSync, writeFileSync } from 'node:fs';
import R from '@dimforge/rapier3d-compat';
import { AI, FIXED_STEP, RACE, TRACK } from './constants';
import { runtime, makeRacers } from './runtime';
import { resetBody, stepVehicle } from './vehiclePhysics';
import { driveAI } from '../components/AI/driver';
import {
  barrierBlocks,
  BARRIER_COUNT,
  gridSpawn,
  makeRibbon,
  nearestTrack,
  sampleTrack,
  trackLength,
} from '../components/Track/trackSpline';
import { crossedCheckpoint, passCheckpoint } from './raceMachine';
import { makeRoadShape } from '../components/Track/trackPhysics';
beforeAll(async () => {
  await R.init();
});
function simulate(playerSpeed: number) {
  runtime.racers = makeRacers();
  runtime.elapsed = 0;
  const world = new R.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = FIXED_STEP;
  world.createCollider(
    R.ColliderDesc.cuboid(500, 0.25, 500).setTranslation(0, -0.25, 0).setFriction(0.4),
  );
  const road = makeRibbon(-TRACK.width / 2, TRACK.width / 2);
  world.createCollider(new R.ColliderDesc(makeRoadShape(R, road)));
  for (const b of barrierBlocks)
    world.createCollider(
      R.ColliderDesc.cuboid(0.42, TRACK.barrierHeight / 2, (trackLength / BARRIER_COUNT + 0.45) / 2)
        .setTranslation(b.x, TRACK.barrierHeight / 2, b.z)
        .setRotation({ x: 0, y: Math.sin(b.yaw / 2), z: 0, w: Math.cos(b.yaw / 2) })
        .setFriction(0.1)
        .setRestitution(0.15),
    );
  const checkpoints = Array.from({ length: RACE.checkpoints }, (_, i) =>
    sampleTrack(i / RACE.checkpoints),
  );
  for (const c of checkpoints)
    world.createCollider(
      R.ColliderDesc.cuboid(TRACK.width / 2 + 0.5, 3, 0.6)
        .setTranslation(c.point.x, 2, c.point.z)
        .setRotation({ x: 0, y: Math.sin(c.yaw / 2), z: 0, w: Math.cos(c.yaw / 2) })
        .setSensor(true),
    );
  const bodies = runtime.racers.map((_, slot) => {
    const s = gridSpawn(slot),
      body = world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(s.x, 0.6, s.z)
          .setRotation({ x: 0, y: Math.sin(s.yaw / 2), z: 0, w: Math.cos(s.yaw / 2) })
          .setAngularDamping(1)
          .setCcdEnabled(true),
      );
    body.setEnabledRotations(false, true, false, true);
    world.createCollider(
      R.ColliderDesc.cuboid(0.95, 0.32, 1.95)
        .setTranslation(0, -0.1, 0)
        .setMass(1000)
        .setFriction(0.1),
      body,
    );
    return body;
  });
  const previous = bodies.map((b) => b.translation());
  const recoveries: unknown[] = [];
  for (let tick = 0; tick < 60 * 360; tick++) {
    runtime.elapsed = tick * FIXED_STEP;
    for (let slot = 0; slot < 4; slot++) {
      const r = runtime.racers[slot],
        body = bodies[slot];
      if (r.lap.finishedAt !== null) continue;
      const stats = stepVehicle(
        body,
        driveAI(body, slot, slot === 0 ? playerSpeed : AI.speeds[slot - 1]),
      );
      r.position.copy(stats.pos);
      r.speed = stats.speed;
      r.yaw = stats.yaw;
      r.u = stats.nearest.u;
      r.maxDistance = Math.max(r.maxDistance, stats.nearest.distance);
      r.stuck = Math.abs(stats.speed) < 1 ? r.stuck + FIXED_STEP : 0;
      if (r.stuck > AI.stuckTime) {
        const contacts: unknown[] = [];
        world.contactPairsWith(body.collider(0), (other) =>
          contacts.push({
            shape: other.shapeType(),
            parent: bodies.findIndex((b) => b.handle === other.parent()?.handle),
            position: other.translation(),
          }),
        );
        recoveries.push({
          time: runtime.elapsed,
          slot,
          u: r.u,
          next: r.lap.nextCheckpoint,
          position: body.translation(),
          contacts,
        });
        const s = sampleTrack(
          ((r.lap.nextCheckpoint - 1 + 24) % 24) / 24 + 0.003,
          slot % 2 ? -2 : 2,
        );
        resetBody(body, { x: s.point.x, z: s.point.z, yaw: s.yaw });
        r.stuck = 0;
        r.resets++;
        previous[slot] = body.translation();
      }
    }
    world.step();
    for (let slot = 0; slot < 4; slot++) {
      const r = runtime.racers[slot],
        body = bodies[slot];
      if (r.lap.finishedAt !== null) continue;
      const to = body.translation(),
        c = checkpoints[r.lap.nextCheckpoint];
      if (
        crossedCheckpoint(previous[slot], to, c.point, c.tangent, c.normal, TRACK.width / 2 + 0.5)
      )
        r.lap = passCheckpoint(r.lap, r.lap.nextCheckpoint, 1, (tick + 1) * FIXED_STEP);
      previous[slot] = to;
      if (r.lap.finishedAt !== null) {
        const p = sampleTrack(0.02, TRACK.width / 2 + 8 + slot * 2.5);
        body.setTranslation({ x: p.point.x, y: 0.6, z: p.point.z }, true);
        body.setEnabled(false);
      }
    }
    if (runtime.racers.every((r) => r.lap.finishedAt !== null)) break;
  }
  const report = runtime.racers.map((r) => ({
    id: r.id,
    laps: r.lap.completedLaps,
    next: r.lap.nextCheckpoint,
    time: r.lap.finishedAt,
    resets: r.resets,
    maxDistance: +r.maxDistance.toFixed(2),
    u: +nearestTrack(r.position.x, r.position.z).u.toFixed(3),
  }));
  mkdirSync('.reports', { recursive: true });
  writeFileSync(`.reports/recoveries-${playerSpeed}.json`, JSON.stringify(recoveries, null, 2));
  road.dispose();
  world.free();
  return report;
}
describe('real Rapier circuit integration', () => {
  it('all four physical vehicles finish three ordered laps', () => {
    const result = simulate(22);
    mkdirSync('.reports', { recursive: true });
    writeFileSync('.reports/race-fast.json', JSON.stringify(result, null, 2));
    expect(result, 'physical race report: ' + JSON.stringify(result)).toSatisfy((rows) =>
      rows.every((r: { laps: number; time: number | null }) => r.laps === 3 && r.time !== null),
    );
    expect(result.map((r) => r.maxDistance)).toSatisfy((values) =>
      values.every((v: number) => v <= TRACK.width / 2),
    );
    expect(
      result.slice(1).every((r) => r.resets === 0),
      'AI recovery counts: ' + JSON.stringify(result),
    ).toBe(true);
    expect(
      [...result].sort((a, b) => a.time! - b.time!)[0].id,
      'finish order: ' + JSON.stringify(result),
    ).toBe(0);
  }, 30000);
  it('a slower player can lose to AI using the same controller', () => {
    const result = simulate(10);
    mkdirSync('.reports', { recursive: true });
    writeFileSync('.reports/race-slow.json', JSON.stringify(result, null, 2));
    expect(
      result.every((r) => r.laps === 3 && r.time !== null),
      'physical report: ' + JSON.stringify(result),
    ).toBe(true);
    expect([...result].sort((a, b) => a.time! - b.time!)[0].id).not.toBe(0);
  }, 30000);
});
