/**
 * Favourite restaurants live in localStorage, keyed by restaurant id.
 *
 * There is no account and no server write, which keeps the app honest: a
 * favourite is a private bookmark on this device, not a public signal.
 */

export const FAVORITES_KEY = "zomato-lite:favorites";
export const FAVORITES_EVENT = "zomato-lite:favorites-changed";

function isRestaurantId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function readFavorites(): number[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // De-duplicate and ignore anything that is not a positive integer id.
    return Array.from(new Set(parsed.filter(isRestaurantId)));
  } catch {
    // Private mode, disabled storage, or hand-edited JSON: start clean.
    return [];
  }
}

export function toggleFavorite(id: number): number[] {
  const current = readFavorites();
  const next = current.includes(id)
    ? current.filter((favoriteId) => favoriteId !== id)
    : [...current, id];

  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // The UI still updates for this page view even if storage is unavailable.
  }

  window.dispatchEvent(new Event(FAVORITES_EVENT));

  return next;
}

/** Keeps every mounted consumer in sync, including other browser tabs. */
export function subscribeToFavorites(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(FAVORITES_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(FAVORITES_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
