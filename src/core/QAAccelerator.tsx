import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import { FIXED_STEP } from './constants';
import { runtime } from './runtime';
import { useRace } from './store';
// Dev-only accelerated integration run. Every extra step uses the same real world,
// controller callbacks and sensor event queue as normal play; no teleports/lap injection.
export function QAAccelerator() {
  const { step } = useRapier();
  const accumulated = useRef(0);
  useFrame((_, dt) => {
    if (
      runtime.qaSpeed <= 1 ||
      !['racing', 'finished'].includes(useRace.getState().phase) ||
      useRace.getState().finishedCount === 4
    ) {
      accumulated.current = 0;
      return;
    }
    accumulated.current += Math.min(dt, 0.1) * (runtime.qaSpeed - 1);
    while (accumulated.current >= FIXED_STEP) {
      step(FIXED_STEP);
      accumulated.current -= FIXED_STEP;
    }
  }, -40);
  return null;
}
