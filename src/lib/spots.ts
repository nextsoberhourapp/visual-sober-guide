/**
 * Saved sober spots keep ONLY the Google Place ID on the phone. Every other
 * place detail (name, address, phone, photo, …) is fetched fresh from Google
 * when the saved list is shown and is never written back to storage.
 */
export type SavedSpot = { id: string };

export const SPOT_KEY = "nsh.savedSpots";
export const PLACES_MIGRATION_KEY = "nsh.migrations.places-v1";
const PROFILE_KEY = "nsh.profile";
const MAX_SPOTS = 40;

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function readRaw(): unknown[] {
  const s = storage();
  if (!s) return [];
  try {
    const raw = s.getItem(SPOT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Old or new entries → ID-only entries. Anything without a string id is skipped. */
export function toIdOnly(list: unknown[]): SavedSpot[] {
  const seen = new Set<string>();
  const out: SavedSpot[] = [];
  for (const e of list) {
    const id = e && typeof e === "object" ? (e as { id?: unknown }).id : undefined;
    if (typeof id !== "string" || !id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id });
  }
  return out.slice(0, MAX_SPOTS);
}

function persist(list: SavedSpot[]) {
  const s = storage();
  if (!s) return;
  try {
    s.setItem(SPOT_KEY, JSON.stringify(toIdOnly(list)));
  } catch {
    /* ignore */
  }
}

function migrationDone(): boolean {
  return storage()?.getItem(PLACES_MIGRATION_KEY) === "done";
}

export function loadSavedSpots(): SavedSpot[] {
  const raw = readRaw();
  const list = toIdOnly(raw);
  // Rewrite to ID-only only after the one-time liked/rejected migration has
  // read the old place names it needs.
  if (migrationDone() && JSON.stringify(raw) !== JSON.stringify(list)) persist(list);
  return list;
}

export function isSavedSpot(id: string, list: SavedSpot[]) {
  return list.some((s) => s.id === id);
}

export function toggleSavedSpot(id: string): SavedSpot[] {
  const list = loadSavedSpots();
  const next = list.some((s) => s.id === id)
    ? list.filter((s) => s.id !== id)
    : [{ id }, ...list];
  persist(next);
  return toIdOnly(next);
}

export function removeSavedSpot(id: string): SavedSpot[] {
  const next = loadSavedSpots().filter((s) => s.id !== id);
  persist(next);
  return next;
}

export const placeRef = (placeId: string) => `place:${placeId}`;

/**
 * One-time cleanup (guarded by nsh.migrations.places-v1):
 * - liked/rejected entries that EXACTLY match one old saved-place name that maps
 *   to exactly one Place ID become `place:<id>`;
 * - entries already `place:<id>` and built-in app IDs are kept;
 * - every other old free-text entry is removed once;
 * - every other profile field is saved back untouched;
 * - saved spots are then reduced to ID-only storage.
 */
export function migratePlacesV1(builtInIds: ReadonlySet<string>) {
  const s = storage();
  if (!s || migrationDone()) return;

  const nameToIds = new Map<string, Set<string>>();
  for (const e of readRaw()) {
    if (!e || typeof e !== "object") continue;
    const { id, name } = e as { id?: unknown; name?: unknown };
    if (typeof id !== "string" || !id || typeof name !== "string" || !name) continue;
    const set = nameToIds.get(name) ?? new Set<string>();
    set.add(id);
    nameToIds.set(name, set);
  }

  try {
    const rawProfile = s.getItem(PROFILE_KEY);
    if (rawProfile) {
      const profile = JSON.parse(rawProfile) as Record<string, unknown>;
      const fix = (list: unknown): string[] | undefined => {
        if (!Array.isArray(list)) return undefined;
        const out: string[] = [];
        for (const entry of list) {
          if (typeof entry !== "string") continue;
          if (entry.startsWith("place:") || builtInIds.has(entry)) {
            out.push(entry);
            continue;
          }
          const ids = nameToIds.get(entry);
          if (ids && ids.size === 1) out.push(placeRef([...ids][0]!));
          // Unmatched or ambiguous free text is dropped once.
        }
        return [...new Set(out)];
      };
      const liked = fix(profile["liked"]);
      const rejected = fix(profile["rejected"]);
      const next = { ...profile };
      if (liked) next["liked"] = liked;
      if (rejected) next["rejected"] = rejected;
      s.setItem(PROFILE_KEY, JSON.stringify(next));
    }
  } catch {
    /* leave the profile as it was */
  }

  try {
    s.setItem(PLACES_MIGRATION_KEY, "done");
  } catch {
    return;
  }
  persist(toIdOnly(readRaw()));
}
