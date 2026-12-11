import { describe, it, expect } from 'vitest';
import { useRace } from './store';
import { runtime } from './runtime';
import { createLapState, passCheckpoint, transition } from './raceMachine';
describe('race lifecycle', () => {
  it('rejects illegal phase transitions', () => {
    expect(transition('menu', 'finish')).toBe('menu');
    expect(transition('racing', 'start')).toBe('racing');
    expect(transition('finished', 'go')).toBe('finished');
  });
  it('restarts cleanly over ten complete races', () => {
    for (let run = 0; run < 10; run++) {
      useRace.getState().menu();
      useRace.getState().start();
      expect(useRace.getState().phase).toBe('countdown');
      expect(runtime.elapsed).toBe(0);
      for (let i = 0; i < 3; i++) useRace.getState().tickCountdown();
      expect(useRace.getState().phase).toBe('racing');
      let lap = createLapState();
      for (let l = 0; l < 3; l++) {
        for (let cp = 1; cp < 24; cp++) lap = passCheckpoint(lap, cp, 1, l * 30 + cp);
        lap = passCheckpoint(lap, 0, 1, (l + 1) * 30);
      }
      runtime.lap = lap;
      runtime.elapsed = 90;
      useRace.getState().syncLap();
      expect(useRace.getState().phase).toBe('finished');
      useRace.getState().start();
      expect(runtime.lap.completedLaps).toBe(0);
      expect(runtime.lap.lapTimes).toEqual([]);
      expect(runtime.elapsed).toBe(0);
      expect(runtime.speed).toBe(0);
      expect(useRace.getState().lap).toBe(1);
    }
  });
});
