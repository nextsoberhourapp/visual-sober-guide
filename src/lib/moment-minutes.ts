import { timeOptions, type Profile } from "./profile";

/** Accepts only a fixed time option as an integer number or plain digit string. */
export function parseMomentMinutes(raw: unknown): number | undefined {
  let n: number;
  if (typeof raw === "number") n = raw;
  else if (typeof raw === "string" && /^\d+$/.test(raw)) n = Number(raw);
  else return undefined;
  return Number.isInteger(n) && (timeOptions as readonly number[]).includes(n) ? n : undefined;
}

/** Returns the loaded profile with only minutes patched, or null when no write is needed. */
export function syncMomentMinutes(loaded: Profile, m: number | undefined): Profile | null {
  if (m === undefined || loaded.minutes === m) return null;
  return { ...loaded, minutes: m };
}
