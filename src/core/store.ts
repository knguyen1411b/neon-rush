import { create } from 'zustand';
import { createLapState, transition } from './raceMachine';
import type { RacePhase } from './raceMachine';
import { runtime, makeRacers } from './runtime';
import type { CameraMode } from './constants';
import { getPlayerRecords, saveRaceResult, type PlayerRecords } from './records';
import type { CarId } from './cars';
import { CARS } from './cars';
import type { TrackId } from '../components/Track/tracks';
import { switchTrack } from '../components/Track/trackSpline';

export type GameTheme = 'neon' | 'day';
export type MenuTab = 'race' | 'garage' | 'tracks';
export type AiDifficulty = 'easy' | 'medium' | 'hard';

interface RaceStore {
  bloom: boolean;
  shadows: boolean;
  muted: boolean;
  toggleMute: () => void;
  theme: GameTheme;
  toggleTheme: () => void;
  track: TrackId;
  setTrack: (track: TrackId) => void;
  car: CarId;
  setCar: (car: CarId) => void;
  carColor: string;
  setCarColor: (color: string) => void;
  aiDifficulty: AiDifficulty;
  setAiDifficulty: (diff: AiDifficulty) => void;
  menuTab: MenuTab;
  setMenuTab: (tab: MenuTab) => void;
  cameraMode: CameraMode;
  cycleCamera: () => void;
  records: PlayerRecords;
  refreshRecords: () => void;
  phase: RacePhase;
  countdown: number;
  lap: number;
  rank: number;
  runId: number;
  order: number[];
  finishedCount: number;
  start: () => void;
  tickCountdown: () => void;
  finish: () => void;
  menu: () => void;
  syncLap: () => void;
}

function cleanRace() {
  runtime.qaSpeed = 1;
  runtime.reset++;
  runtime.racers = makeRacers();
  runtime.elapsed = 0;
  runtime.lap = createLapState();
  runtime.speed = 0;
  runtime.drift = false;
  runtime.boost = 0.6;
  runtime.boosting = false;
  runtime.boostPadSerial = 0;
  runtime.impactAt = -1;
  runtime.impactSerial = 0;
  runtime.fx = { marks: 0, smoke: 0, sparks: 0 };
  runtime.offroad = false;
  runtime.probe.active = false;
  runtime.crash.running = false;
  runtime.crash.pending = false;
  runtime.sensorProbe = { active: false, elapsed: 0, lap: createLapState(), asPlayer: false };
}

export const useRace = create<RaceStore>((set, get) => ({
  bloom: true,
  shadows: true,
  muted: false,
  toggleMute: () => set({ muted: !get().muted }),
  theme: 'neon',
  toggleTheme: () => set((s) => ({ theme: s.theme === 'neon' ? 'day' : 'neon' })),
  track: 'alpine',
  setTrack: (track: TrackId) => {
    switchTrack(track);
    cleanRace();
    set({ track });
  },
  car: 'apex-gt',
  setCar: (car: CarId) => {
    const defaultColor = CARS[car]?.defaultColor || '#00f0ff';
    set({ car, carColor: defaultColor });
  },
  carColor: '#00f0ff',
  setCarColor: (carColor: string) => set({ carColor }),
  aiDifficulty: 'medium',
  setAiDifficulty: (aiDifficulty: AiDifficulty) => set({ aiDifficulty }),
  menuTab: 'race',
  setMenuTab: (menuTab: MenuTab) => set({ menuTab }),
  cameraMode: 'chase',
  cycleCamera: () => {
    const modes: CameraMode[] = ['chase', 'hood', 'close'];
    const next = modes[(modes.indexOf(get().cameraMode) + 1) % modes.length];
    runtime.cameraMode = next;
    set({ cameraMode: next });
  },
  records: getPlayerRecords(),
  refreshRecords: () => set({ records: getPlayerRecords() }),
  phase: 'menu',
  countdown: 3,
  lap: 1,
  rank: 1,
  runId: 0,
  order: [0, 1, 2, 3],
  finishedCount: 0,
  start: () => {
    if (!['menu', 'finished'].includes(get().phase)) return;
    cleanRace();
    set((s) => ({
      phase: transition(s.phase, 'start'),
      countdown: 3,
      lap: 1,
      rank: 1,
      order: [0, 1, 2, 3],
      finishedCount: 0,
      runId: s.runId + 1,
    }));
  },
  tickCountdown: () => {
    if (get().phase !== 'countdown') return;
    const n = get().countdown - 1;
    set({ countdown: n, phase: n === 0 ? 'racing' : 'countdown' });
  },
  finish: () => {
    const state = get();
    if (state.phase === 'racing') {
      const best = runtime.lap.lapTimes.length ? Math.min(...runtime.lap.lapTimes) : null;
      saveRaceResult(best, runtime.lap.finishedAt, state.rank, state.track);
      set({ records: getPlayerRecords(), phase: transition(state.phase, 'finish') });
    }
  },
  menu: () => {
    cleanRace();
    runtime.autoDrive = false;
    set({
      phase: 'menu',
      countdown: 3,
      lap: 1,
      rank: 1,
      order: [0, 1, 2, 3],
      finishedCount: 0,
      records: getPlayerRecords(),
    });
  },
  syncLap: () => {
    const n = Math.min(3, runtime.lap.completedLaps + 1);
    if (n !== get().lap) set({ lap: n });
    if (runtime.lap.finishedAt !== null) {
      runtime.sensorProbe.active = false;
      get().finish();
    }
  },
}));
