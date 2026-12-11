import { useAfterPhysicsStep, useBeforePhysicsStep } from '@react-three/rapier';
import { runtime } from './runtime';
import { FIXED_STEP } from './constants';
import { useRace } from './store';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { raceProgress } from './raceMachine';
export function RaceDirector() {
  const frames = useRef({ count: 0, time: 0 });
  useFrame((_, dt) => {
    const f = frames.current;
    f.count++;
    f.time += dt;
    if (f.time >= 3) {
      runtime.fps = Math.round(f.count / f.time);
      f.count = 0;
      f.time = 0;
    }
  });
  useBeforePhysicsStep(() => {
    if (
      useRace.getState().phase === 'racing' ||
      (useRace.getState().phase === 'finished' &&
        runtime.racers.some((r) => r.lap.finishedAt === null))
    )
      runtime.elapsed += FIXED_STEP;
  });
  useAfterPhysicsStep(() => {
    runtime.racers[0].lap = runtime.lap;
    for (const r of runtime.racers) r.progress = raceProgress(r.lap, r.u);
    const order = [...runtime.racers]
      .sort((a, b) => {
        if (a.lap.finishedAt !== null && b.lap.finishedAt !== null)
          return a.lap.finishedAt - b.lap.finishedAt;
        return b.progress - a.progress || a.id - b.id;
      })
      .map((r) => r.id);
    const state = useRace.getState(),
      finishedCount = runtime.racers.filter((r) => r.lap.finishedAt !== null).length;
    if (order.some((id, i) => id !== state.order[i]) || state.finishedCount !== finishedCount)
      useRace.setState({ order, rank: order.indexOf(0) + 1, finishedCount });
    if (useRace.getState().phase === 'racing') useRace.getState().syncLap();
  });
  return null;
}
