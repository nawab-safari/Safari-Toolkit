const FAVORITES_KEY = 'safari-toolkit:favorites';
const RECENT_KEY = 'safari-toolkit:recent';
const MAX_RECENT = 6;
export const STORAGE_EVENT = 'safari-toolkit:storage';

function readList(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function writeList(key: string, value: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function getFavorites(): string[] {
  return readList(FAVORITES_KEY);
}

export function isFavorite(slug: string): boolean {
  return getFavorites().includes(slug);
}

export function toggleFavorite(slug: string): boolean {
  const current = getFavorites();
  const exists = current.includes(slug);
  const next = exists ? current.filter((item) => item !== slug) : [slug, ...current];
  writeList(FAVORITES_KEY, next);
  return !exists;
}

export function getRecentTools(): string[] {
  return readList(RECENT_KEY);
}

export function recordRecentTool(slug: string): void {
  const current = getRecentTools().filter((item) => item !== slug);
  writeList(RECENT_KEY, [slug, ...current].slice(0, MAX_RECENT));
}
