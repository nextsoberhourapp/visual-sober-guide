export type SavedSpot = {
  id: string;
  name: string;
  photo?: string | null;
  address?: string | null;
  phone?: string | null;
  mapsUri?: string | null;
  website?: string | null;
  description?: string | null;
};

const SPOT_KEY = "nsh.savedSpots";

export function loadSavedSpots(): SavedSpot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SPOT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedSpot[]) : [];
  } catch {
    return [];
  }
}

function persist(list: SavedSpot[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SPOT_KEY, JSON.stringify(list.slice(0, 40)));
  } catch {
    /* ignore */
  }
}

export function isSavedSpot(id: string, list: SavedSpot[]) {
  return list.some((s) => s.id === id);
}

export function toggleSavedSpot(spot: SavedSpot): SavedSpot[] {
  const list = loadSavedSpots();
  const next = list.some((s) => s.id === spot.id)
    ? list.filter((s) => s.id !== spot.id)
    : [spot, ...list];
  persist(next);
  return next;
}

export function removeSavedSpot(id: string): SavedSpot[] {
  const next = loadSavedSpots().filter((s) => s.id !== id);
  persist(next);
  return next;
}
