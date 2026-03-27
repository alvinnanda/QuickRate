import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  saveHistory,
  getHistory,
  deleteHistory,
  STORAGE_KEY,
  MAX_ENTRIES,
} from '../utils/historyStorage';

function makeEntry(overrides = {}) {
  const ts = overrides.timestamp || Date.now();
  return {
    id: overrides.id || `id-${ts}`,
    origin: { code: '3201', name: 'Bogor', type: 'regency', parentName: 'Jawa Barat', displayLabel: 'Bogor, Jawa Barat' },
    destination: { code: '3578', name: 'Surabaya', type: 'regency', parentName: 'Jawa Timur', displayLabel: 'Surabaya, Jawa Timur' },
    weight: 1000,
    length: 10,
    width: 10,
    height: 10,
    timestamp: ts,
    ...overrides,
  };
}

describe('historyStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('constants', () => {
    it('STORAGE_KEY should be quickrate_history', () => {
      expect(STORAGE_KEY).toBe('quickrate_history');
    });

    it('MAX_ENTRIES should be 10', () => {
      expect(MAX_ENTRIES).toBe(10);
    });
  });

  describe('getHistory', () => {
    it('returns empty array when localStorage is empty', () => {
      expect(getHistory()).toEqual([]);
    });

    it('returns stored history entries', () => {
      const entry = makeEntry();
      localStorage.setItem(STORAGE_KEY, JSON.stringify([entry]));
      expect(getHistory()).toEqual([entry]);
    });

    it('returns empty array and resets when JSON is invalid', () => {
      localStorage.setItem(STORAGE_KEY, 'not-valid-json{{{');
      expect(getHistory()).toEqual([]);
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual([]);
    });

    it('returns empty array and resets when stored value is not an array', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ foo: 'bar' }));
      expect(getHistory()).toEqual([]);
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual([]);
    });
  });

  describe('saveHistory', () => {
    it('saves a single entry', () => {
      const entry = makeEntry();
      saveHistory(entry);
      const result = getHistory();
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(entry);
    });

    it('appends to existing entries', () => {
      const entry1 = makeEntry({ id: 'a', timestamp: 1000 });
      const entry2 = makeEntry({ id: 'b', timestamp: 2000 });
      saveHistory(entry1);
      saveHistory(entry2);
      expect(getHistory()).toHaveLength(2);
    });

    it('enforces max 10 entries by removing oldest', () => {
      // Add 10 entries with unique weights to avoid deduplication
      for (let i = 0; i < 10; i++) {
        saveHistory(makeEntry({ id: `entry-${i}`, timestamp: i * 1000, weight: 1000 + i }));
      }
      expect(getHistory()).toHaveLength(10);

      // Add 11th entry — oldest (timestamp=0) should be removed
      saveHistory(makeEntry({ id: 'entry-10', timestamp: 10000, weight: 2000 }));
      const history = getHistory();
      expect(history).toHaveLength(10);
      expect(history.find((e) => e.id === 'entry-0')).toBeUndefined();
      expect(history.find((e) => e.id === 'entry-10')).toBeDefined();
    });

    it('removes the entry with the oldest timestamp when exceeding limit', () => {
      // Insert entries with non-sequential timestamps and unique weights
      const timestamps = [500, 100, 300, 900, 200, 800, 400, 700, 600, 1000];
      timestamps.forEach((ts, i) => {
        saveHistory(makeEntry({ id: `e-${i}`, timestamp: ts, weight: 1000 + i }));
      });

      // Add one more — entry with timestamp=100 (id=e-1) should be evicted
      saveHistory(makeEntry({ id: 'new', timestamp: 1100, weight: 2000 }));
      const history = getHistory();
      expect(history).toHaveLength(10);
      expect(history.find((e) => e.id === 'e-1')).toBeUndefined();
    });
  });

  describe('deleteHistory', () => {
    it('removes entry by id', () => {
      saveHistory(makeEntry({ id: 'to-remove', timestamp: 1000 }));
      saveHistory(makeEntry({ id: 'to-keep', timestamp: 2000 }));
      deleteHistory('to-remove');
      const history = getHistory();
      expect(history).toHaveLength(1);
      expect(history[0].id).toBe('to-keep');
    });

    it('does nothing if id not found', () => {
      saveHistory(makeEntry({ id: 'existing', timestamp: 1000 }));
      deleteHistory('non-existent');
      expect(getHistory()).toHaveLength(1);
    });
  });

  describe('error handling - localStorage unavailable', () => {
    it('getHistory returns empty array when localStorage throws', () => {
      const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('localStorage disabled');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('localStorage disabled');
      });
      expect(getHistory()).toEqual([]);
      spy.mockRestore();
    });

    it('saveHistory does not throw when localStorage is unavailable', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('localStorage disabled');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('localStorage disabled');
      });
      expect(() => saveHistory(makeEntry())).not.toThrow();
      vi.restoreAllMocks();
    });

    it('deleteHistory does not throw when localStorage is unavailable', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('localStorage disabled');
      });
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('localStorage disabled');
      });
      expect(() => deleteHistory('some-id')).not.toThrow();
      vi.restoreAllMocks();
    });
  });
});
