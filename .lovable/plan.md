# Batch CC-0: Comfort storage foundation (no UI)

## Baseline
- HEAD is c88c70a, and the working copy has no unsaved changes. Confirmed.
- src/lib/comfort.ts does not exist yet.
- wipeEverything() in src/lib/wipe.ts already removes every "nsh.*" key, so it will also remove "nsh.comfort" without any change.
- src/lib/ai-payload.ts and src/lib/analytics.functions.ts both exist.

## Changed files (exactly two, both new)
1. src/lib/comfort.ts
2. src/__tests__/comfort.test.ts

No other file changes: no UI, routes, billing, network, location, sign-in, AI, analytics, wipe.ts, profile.ts, package.json, lockfiles or auto-generated files. If a build or test fix would need any other file, I will stop and report.

## src/lib/comfort.ts outline
```text
// Comfort preferences stay on this device only. They are never sent to a
// server, the AI, analytics or Maps. Any future provider-reported venue
// accessibility (e.g. Google Places) must be labeled "provider-reported",
// never "independently verified".

export const COMFORT_KEY = "nsh.comfort";
export const COMFORT_VERSION = 1;
export const COMFORT_FIELDS = ["stepFree","seating","restroom","quiet","shortWalks"] as const;
export type ComfortField = typeof COMFORT_FIELDS[number];
export type ComfortAnswer = "yes" | "no" | "prefer_not";
//   yes = requests this accommodation; no = not required (must never
//   exclude accessible places); prefer_not = unanswered (the default)
export type ComfortPrefs = Record<ComfortField, ComfortAnswer>;
export type SaveResult = { ok: true } | { ok: false; reason: "unavailable" | "unsupported_version" };
export const DEFAULT_COMFORT: Readonly<ComfortPrefs>  // all "prefer_not", frozen

function storage(): Storage | null    // typeof window check + try/catch, else null
function sanitize(raw: unknown): ComfortPrefs
  // starts from defaults; copies only known fields with a valid answer;
  // an invalid field stays "prefer_not"; extra keys are dropped
function readRaw(): { status: "none" | "ok" | "unsupported"; prefs: ComfortPrefs }
  // read-only. Missing, bad JSON, or not a plain object with an object prefs -> "none"
  // v !== 1 -> "unsupported" (never touches storage)

export function loadComfort(): ComfortPrefs           // readRaw().prefs; never writes
export function saveComfort(prefs): SaveResult
  // unsupported stored version -> {ok:false, reason:"unsupported_version"}
  // setItem(JSON.stringify({v:1, prefs: sanitize(prefs)})) in try/catch -> unavailable
export function setComfortAnswer(field, answer): SaveResult
  // invalid field or answer -> sanitized (ignored); loads, sets, then saves
export function clearComfort(): boolean               // removeItem in try/catch
export function requestedAccommodations(prefs): ComfortField[]  // only "yes", in field order
```
No imports at all, so no fetch, createServerFn, server, AI, analytics or Maps code.

## src/__tests__/comfort.test.ts (13 tests)
Each test sets up an in-memory localStorage stand-in on window, and spies are used where needed.
1. Nothing saved: all five fields are "prefer_not".
2. A save followed by a load returns the same answers.
3. Malformed JSON returns the defaults.
4. An array, null, a string or a missing prefs object each return the defaults.
5. v:2 data: load returns the defaults, save returns "unsupported_version", and the stored string is unchanged byte for byte.
6. One invalid value resets only that field, and the other fields are kept.
7. Unknown extra keys are dropped from what save writes.
8. When getItem throws, and when window is removed, load returns the defaults without throwing.
9. When setItem throws, save and set return { ok: false } without throwing.
10. requestedAccommodations returns only the "yes" fields. All "no" and all "prefer_not" each return [].
11. loadComfort never calls setItem or removeItem, across the empty, valid, bad and v:2 cases.
12. wipeEverything(), imported unchanged from src/lib/wipe.ts, removes "nsh.comfort".
13. Device-only boundary, checked by reading source files with fs:
    - comfort.ts has no fetch, no createServerFn and no import statements.
    - No other file under src imports a comfort module path (`/comfort"` or `/comfort'`) or contains "nsh.comfort", except this test.
    - ai-payload.ts and analytics.functions.ts do not reference the comfort module.

## Acceptance
- Exactly the two new files change.
- All 13 new tests pass.
- The full test suite and the type check pass. Any timeouts will be named, and none is known today.
- App behaviour is unchanged, because nothing imports comfort.ts.
- Nothing is published, merged or built for Android.

## Rollback
Revert to c88c70a. This batch writes no user data.

## Risks and questions
- Test 13 wording: the plain word "comfort" already appears in other files: secular-fallbacks.ts, faith-fallbacks.ts, confidence.functions.ts and animals.functions.ts. The test will therefore check for imports of the comfort module and for "nsh.comfort", not the bare word. This needs your OK.
- Test 13 is a text scan of the source, not a runtime guarantee.
- setComfortAnswer with an invalid field or answer: the plan ignores the change and still saves the sanitized current prefs. The alternative is to return { ok: false } without writing. Please choose one.
