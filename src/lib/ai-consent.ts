/**
 * One-time choice before any cloud-AI request (activity ideas, Faith & Quiet,
 * Animals, Dating & Confidence, App Guide). Does NOT cover Listen or Find Nearby.
 *
 * Stored on the device only as `nsh.ai-consent` = "yes" | "no".
 * Anything else (missing, unreadable, unexpected) counts as unanswered.
 */
import { useEffect, useState, useSyncExternalStore } from "react";

export const AI_CONSENT_KEY = "nsh.ai-consent";
export type AiConsent = "yes" | "no" | null;

/** Result returned instead of calling the AI when consent is not "yes". */
export const AI_OFF = "off" as const;

export function readAiConsent(): AiConsent {
  try {
    if (typeof window === "undefined") return null;
    const v = window.localStorage.getItem(AI_CONSENT_KEY);
    return v === "yes" || v === "no" ? v : null;
  } catch {
    return null;
  }
}

function writeAiConsent(v: "yes" | "no") {
  try {
    window.localStorage.setItem(AI_CONSENT_KEY, v);
  } catch {
    /* storage blocked: the answer applies to this request only */
  }
}

/* ---------- shared sheet state (one sheet for all simultaneous callers) ---------- */

const waiters = new Set<(ok: boolean) => void>();
let sheetOpen = false;
let version = 0;
const listeners = new Set<() => void>();
const hosts: number[] = [];
let nextHost = 1;
/** Bumped whenever consent is revoked locally; replies from an older epoch are dropped. */
let aiEpoch = 0;

/** Query-key prefixes of every AI request/result query. */
export const AI_QUERY_KEYS = [
  "adventures",
  "blueprint-plan",
  "moment",
  "faith",
  "animals",
  "game-plan",
  "confidence-challenge",
  "confidence-help",
] as const;

function emit() {
  version += 1;
  listeners.forEach((l) => l());
}

function settle(ok: boolean) {
  const list = [...waiters];
  waiters.clear();
  sheetOpen = false;
  list.forEach((r) => r(ok));
  emit();
}

/**
 * Resolves true only when the stored choice is "yes" or the person taps "Use AI ideas".
 * Waits for the sheet when unanswered. Aborting (leaving the screen) resolves false.
 */
export function ensureAiConsent(signal?: AbortSignal): Promise<boolean> {
  const c = readAiConsent();
  if (c === "yes") return Promise.resolve(true);
  if (c === "no") return Promise.resolve(false);
  if (signal?.aborted) return Promise.resolve(false);
  return new Promise<boolean>((resolve) => {
    const done = (ok: boolean) => resolve(ok);
    waiters.add(done);
    signal?.addEventListener(
      "abort",
      () => {
        if (!waiters.delete(done)) return;
        resolve(false);
        if (waiters.size === 0) {
          sheetOpen = false;
          emit();
        }
      },
      { once: true },
    );
    if (!sheetOpen) {
      sheetOpen = true;
      emit();
    }
  });
}

/**
 * Run an AI call only after consent; otherwise return `off` without calling it.
 * A reply that comes back after the request was aborted, AI was turned off, or
 * Delete Everything ran is dropped and `off` is returned instead. (This only stops
 * the app from showing/keeping it; work already on the server is not recalled.)
 */
export async function withAiConsent<T, O>(
  signal: AbortSignal | undefined,
  run: () => Promise<T>,
  off: O,
): Promise<T | O> {
  const epoch = aiEpoch;
  const ok = await ensureAiConsent(signal);
  if (!ok || signal?.aborted || epoch !== aiEpoch) return off;
  const result = await run();
  if (signal?.aborted || epoch !== aiEpoch || readAiConsent() !== "yes") return off;
  return result;
}

/** "yes"/"no" are stored; "dismiss" stores nothing and sends no request this time. */
export function answerAiChoice(choice: "yes" | "no" | "dismiss") {
  if (choice !== "dismiss") writeAiConsent(choice);
  settle(choice === "yes");
}

/** You screen: open the same sheet to turn AI on. "yes" is saved only on "Use AI ideas". */
export function openAiChoice() {
  if (!sheetOpen) {
    sheetOpen = true;
    emit();
  }
}

/** You screen: turning AI off needs no sheet. */
export function turnAiOff() {
  aiEpoch += 1;
  writeAiConsent("no");
  settle(false);
}

/** Delete Everything: drop any in-memory pending state too. */
export function resetAiConsentMemory() {
  aiEpoch += 1;
  settle(false);
}

/**
 * Delete Everything, step 1: removes the stored choice (so it reads as unanswered,
 * never "yes"), bumps the epoch and settles every waiter as "off" — before any
 * query is cancelled or cleared. Unanswered, not "no": the person is asked again.
 */
export function revokeAiConsentForWipe() {
  try {
    if (typeof window !== "undefined") window.localStorage.removeItem(AI_CONSENT_KEY);
  } catch {
    /* storage blocked */
  }
  resetAiConsentMemory();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export const __subscribeAiConsentForTests = subscribe;

/* ---------- visual sheet hosts (React-free, testable) ---------- */

/** Only components that render the sheet register here. */
export function registerSheetHost(): number {
  const id = nextHost++;
  hosts.push(id);
  emit();
  return id;
}

export function unregisterSheetHost(id: number) {
  const at = hosts.indexOf(id);
  if (at >= 0) hosts.splice(at, 1);
  // Nobody left to show the sheet: the person left the screen.
  if (hosts.length === 0 && waiters.size) settle(false);
  else emit();
}

export function isSheetVisibleFor(id: number | null): boolean {
  return id !== null && sheetOpen && hosts[0] === id;
}

export function __sheetHostCountForTests() {
  return hosts.length;
}

export function __waiterCountForTests() {
  return waiters.size;
}

/** State reader for screens: consent + aiKey. Never registers as a sheet host. */
export function useAiConsent() {
  const v = useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
  const [consent, setConsent] = useState<AiConsent>(null);

  useEffect(() => {
    setConsent(readAiConsent());
  }, [v]);

  return {
    consent,
    /** "on" unless the stored choice is "no"; use in query keys. */
    aiKey: consent === "no" ? "ai-off" : "ai-on",
  };
}

/** Visual sheet host only (AiChoiceHost). Re-renders on every shared state change. */
export function useAiSheetHost(): boolean {
  useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
  const [id, setId] = useState<number | null>(null);

  useEffect(() => {
    const h = registerSheetHost();
    setId(h);
    return () => unregisterSheetHost(h);
  }, []);

  return isSheetVisibleFor(id);
}

/** Results that came back "off" are always stale, so the sheet may appear next time. */
export function aiStaleTime(ms: number) {
  return (q: { state: { data?: unknown } }) =>
    (q.state.data as { error?: unknown } | undefined)?.error === AI_OFF ? 0 : ms;
}

/** Test-only reset. */
export function __resetAiConsentForTests() {
  waiters.clear();
  sheetOpen = false;
  hosts.length = 0;
  emit();
}
