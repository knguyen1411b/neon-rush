import { describe, it, expect, beforeEach } from 'vitest';
import { getPlayerRecords, saveRaceResult } from './records';

describe('Player Records & Persistence', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    length: 0,
    key: () => null,
  };

  beforeEach(() => {
    store.clear();
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
  });

  it('initializes with default empty records', () => {
    const records = getPlayerRecords();
    expect(records.bestLap).toBeNull();
    expect(records.bestRace).toBeNull();
    expect(records.history).toEqual([]);
    expect(records.totalRaces).toBe(0);
    expect(records.wins).toBe(0);
  });

  it('saves and updates new best lap and race time', () => {
    const result1 = saveRaceResult(32.5, 98.4, 1);
    expect(result1.isNewBestLap).toBe(true);
    expect(result1.isNewBestRace).toBe(true);
    expect(result1.records.bestLap).toBe(32.5);
    expect(result1.records.bestRace).toBe(98.4);
    expect(result1.records.wins).toBe(1);
    expect(result1.records.totalRaces).toBe(1);

    // Slower lap should not override bestLap
    const result2 = saveRaceResult(35.0, 102.0, 2);
    expect(result2.isNewBestLap).toBe(false);
    expect(result2.isNewBestRace).toBe(false);
    expect(result2.records.bestLap).toBe(32.5);
    expect(result2.records.totalRaces).toBe(2);
    expect(result2.records.wins).toBe(1);

    // Faster lap should update bestLap
    const result3 = saveRaceResult(30.1, 95.0, 1);
    expect(result3.isNewBestLap).toBe(true);
    expect(result3.records.bestLap).toBe(30.1);
    expect(result3.records.wins).toBe(2);
  });
});
