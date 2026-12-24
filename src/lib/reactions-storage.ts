const STORAGE_KEY = 'openletter:reactions:v1';

// Tolerates legacy `{ [letterId]: ['heart'] }` entries alongside boolean `true`.
type ReactionStore = Record<string, boolean | string[]>;

function readStore(): ReactionStore {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as ReactionStore) : {};
  } catch {
    return {};
  }
}

function writeStore(store: ReactionStore): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

/**
 * Returns whether the current browser has loved a given note.
 */
export function hasLovedLetter(letterId: string): boolean {
  const entry = readStore()[letterId];
  if (entry === true) {
    return true;
  }
  return Array.isArray(entry) && entry.includes('heart');
}

/**
 * Persists whether the current browser has loved a note.
 */
export function setLovedLetter(letterId: string, loved: boolean): void {
  const store = readStore();
  if (loved) {
    store[letterId] = true;
  } else {
    delete store[letterId];
  }
  writeStore(store);
}
