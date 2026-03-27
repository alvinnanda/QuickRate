/**
 * Utility module for storing shipping history in localStorage.
 * Stores, reads, and deletes search history with a limit of 10 entries.
 */

export const STORAGE_KEY = 'quickrate_history';
export const MAX_ENTRIES = 10;

/**
 * Reads search history from localStorage.
 * @returns {SearchHistory[]} array of search history, or empty array if error
 */
export function getHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data === null) {
      return [];
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      return [];
    }
    return parsed;
  } catch {
    // localStorage not available or JSON parse error → reset to empty array
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    } catch {
      // localStorage completely unavailable
    }
    return [];
  }
}

/**
 * Saves a search history entry to localStorage.
 * If number of entries exceeds MAX_ENTRIES, delete the oldest entry by timestamp.
 * @param {SearchHistory} entry - search history entry
 */
export function saveHistory(entry) {
  try {
    const history = getHistory();
    
    // Filter out old entries that are identical to the new entry
    const filteredHistory = history.filter(item => !(
      item.origin?.code === entry.origin?.code &&
      item.destination?.code === entry.destination?.code &&
      item.weight === entry.weight &&
      item.length === entry.length &&
      item.width === entry.width &&
      item.height === entry.height
    ));

    filteredHistory.push(entry);

    if (filteredHistory.length > MAX_ENTRIES) {
      filteredHistory.sort((a, b) => a.timestamp - b.timestamp);
      filteredHistory.splice(0, filteredHistory.length - MAX_ENTRIES);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredHistory));
  } catch {
    // localStorage not available → silently fail
  }
}

/**
 * Deletes a search history entry by id.
 * @param {string} id - unique ID of the entry to delete
 */
export function deleteHistory(id) {
  try {
    const history = getHistory();
    const filtered = history.filter((entry) => entry.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // localStorage not available → silently fail
  }
}
