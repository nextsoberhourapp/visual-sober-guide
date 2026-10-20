// Pure helpers for Nearby's location request state. No browser APIs here.
export type GeoResult =
  | { status: "ok"; lat: number; lng: number }
  | { status: "denied" }
  | { status: "timeout" }
  | { status: "unavailable" };

export type LocState = {
  coords: { lat: number; lng: number } | null;
  denied: boolean;
  locError: "timeout" | "unavailable" | null;
};

/** Maps a geolocation error to a narrow status. Unknown errors never become "denied". */
export function classifyGeoError(err: unknown): "denied" | "timeout" | "unavailable" {
  const e = (err ?? {}) as { code?: unknown; message?: unknown };
  if (e.code === 1) return "denied";
  if (e.code === 3) return "timeout";
  if (e.code === 2) return "unavailable";
  const msg = typeof e.message === "string" ? e.message.toLowerCase() : "";
  if (/denied|not authori[sz]ed/.test(msg)) return "denied";
  if (/timed? ?out|timeout/.test(msg)) return "timeout";
  return "unavailable";
}

/** Applies a result only when it belongs to the latest request. */
export function applyLocationResult(
  state: LocState,
  result: GeoResult,
  reqId: number,
  latestId: number,
): LocState {
  if (reqId !== latestId) return state;
  if (result.status === "ok")
    return { coords: { lat: result.lat, lng: result.lng }, denied: false, locError: null };
  if (result.status === "denied") return { ...state, denied: true, locError: null };
  return { ...state, locError: result.status };
}
