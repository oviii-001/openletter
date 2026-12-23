import type { ReactionType } from '@/lib/letters';

const STORAGE_KEY = 'openletter:reactions:v1';

type ReactionMap = Record<string, ReactionType[]>;

function readStore(): ReactionMap {
  if (typeof window === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as ReactionMap) : {};
  } catch {
    return {};
  }
}

function writeStore(store: ReactionMap): void {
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
 * Returns the reactions the current browser has toggled on a given note.
 */
export function getUserReactions(letterId: string): ReactionType[] {
  const store = readStore();
  const list = store[letterId];
  return Array.isArray(list) ? list : [];
}

/**
 * Persists whether the current browser has toggled a reaction on a note.
 */
export function setUserReaction(
  letterId: string,
  type: ReactionType,
  active: boolean,
): void {
  const store = readStore();
  const current = new Set<ReactionType>(Array.isArray(store[letterId]) ? store[letterId] : []);
  if (active) {
    current.add(type);
  } else {
    current.delete(type);
  }
  if (current.size === 0) {
    delete store[letterId];
  } else {
    store[letterId] = Array.from(current);
  }
  writeStore(store);
}
