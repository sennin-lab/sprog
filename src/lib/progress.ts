const KEY = 'sprog-progress-v1';
const LEGACY_KEY = 'lab-webapp-progress-v3';

/** Reads cleared exercise ids from localStorage (falls back to the legacy key once). */
export function loadCleared(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY) ?? '[]';
    return new Set<string>(JSON.parse(raw) as string[]);
  } catch {
    return new Set<string>();
  }
}

export function saveCleared(ids: Set<string>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...ids]));
  } catch {
    /* storage unavailable: progress lives for this session only */
  }
}
