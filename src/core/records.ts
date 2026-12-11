export interface RaceHistoryItem {
  date: string;
  bestLap: number;
  totalTime: number;
  rank: number;
  trackId?: string;
}

export interface PlayerRecords {
  bestLap: number | null;
  bestRace: number | null;
  bestLapByTrack: Record<string, number>;
  history: RaceHistoryItem[];
  totalRaces: number;
  wins: number;
}

const STORAGE_KEY = 'neon_rush_player_records_v1';

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    if (typeof localStorage !== 'undefined') return localStorage;
    return null;
  } catch {
    return null;
  }
}

export function getPlayerRecords(): PlayerRecords {
  try {
    const storage = getStorage();
    const raw = storage ? storage.getItem(STORAGE_KEY) : null;
    if (!raw) {
      return {
        bestLap: null,
        bestRace: null,
        bestLapByTrack: {},
        history: [],
        totalRaces: 0,
        wins: 0,
      };
    }
    const data = JSON.parse(raw);
    return {
      bestLap: typeof data.bestLap === 'number' ? data.bestLap : null,
      bestRace: typeof data.bestRace === 'number' ? data.bestRace : null,
      bestLapByTrack:
        typeof data.bestLapByTrack === 'object' && data.bestLapByTrack !== null
          ? data.bestLapByTrack
          : data.bestLap
            ? { alpine: data.bestLap }
            : {},
      history: Array.isArray(data.history) ? data.history.slice(0, 10) : [],
      totalRaces: typeof data.totalRaces === 'number' ? data.totalRaces : 0,
      wins: typeof data.wins === 'number' ? data.wins : 0,
    };
  } catch {
    return {
      bestLap: null,
      bestRace: null,
      bestLapByTrack: {},
      history: [],
      totalRaces: 0,
      wins: 0,
    };
  }
}

export function saveRaceResult(
  lapTime: number | null,
  totalTime: number | null,
  rank: number,
  trackId: string = 'alpine',
): { isNewBestLap: boolean; isNewBestRace: boolean; records: PlayerRecords } {
  try {
    const storage = getStorage();
    const current = getPlayerRecords();
    let isNewBestLap = false;
    let isNewBestRace = false;

    if (lapTime !== null && lapTime > 0) {
      const prevTrackBest = current.bestLapByTrack[trackId];
      if (prevTrackBest === undefined || lapTime < prevTrackBest) {
        current.bestLapByTrack[trackId] = lapTime;
        isNewBestLap = true;
      }
      if (current.bestLap === null || lapTime < current.bestLap) {
        current.bestLap = lapTime;
      }
    }

    if (totalTime !== null && totalTime > 0) {
      if (current.bestRace === null || totalTime < current.bestRace) {
        current.bestRace = totalTime;
        isNewBestRace = true;
      }
    }

    current.totalRaces++;
    if (rank === 1) current.wins++;

    if (lapTime !== null && totalTime !== null) {
      current.history.unshift({
        date: new Date().toLocaleDateString('vi-VN'),
        bestLap: lapTime,
        totalTime,
        rank,
        trackId,
      });
      current.history = current.history.slice(0, 8);
    }

    if (storage) {
      storage.setItem(STORAGE_KEY, JSON.stringify(current));
    }
    return { isNewBestLap, isNewBestRace, records: current };
  } catch {
    return {
      isNewBestLap: false,
      isNewBestRace: false,
      records: getPlayerRecords(),
    };
  }
}
