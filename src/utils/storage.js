/**
 * storage.js
 * -----------
 * Small helper layer around localStorage so the rest of the app never
 * touches `window.localStorage` directly. Keeping it in one place means
 * if we ever need to change the storage key, add versioning, or swap
 * to a different persistence mechanism, there's only one file to edit.
 *
 * Exports:
 *  - loadBoxes(): reads and parses the saved box list, or returns a
 *    sensible default if nothing is saved yet (first visit) or the
 *    saved data is corrupted.
 *  - saveBoxes(boxes): stringifies and writes the box list.
 */

const STORAGE_KEY = "box-inventory-tracker:boxes";

// Reads the box list from localStorage.
// Wrapped in try/catch because localStorage can throw (e.g. private
// browsing modes, storage quota exceeded) and JSON.parse can throw on
// corrupted/old data. Either way we fail safe and hand back an empty list
// rather than crashing the app on load.
export function loadBoxes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Guard against corrupted data that isn't actually an array.
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Failed to load boxes from localStorage:", err);
    return [];
  }
}

// Writes the box list to localStorage.
export function saveBoxes(boxes) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(boxes));
  } catch (err) {
    console.error("Failed to save boxes to localStorage:", err);
  }
}
