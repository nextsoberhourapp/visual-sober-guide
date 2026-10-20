# PLAN REVISION — Nearby State + Hours Cleanup

This replaces the old Nearby plan and follows your revised requirements 1-8. Preview only. No code edits until approved. No publishing.

## 1. Moment -> Nearby time sync (`src/routes/moment.tsx`)
- `m` is already validated by `validateSearch` against `timeOptions` (5, 10, 15, 20, 30, 60); anything else becomes `undefined`. Tighten it so only an integer number or an integer-only string matching a fixed option passes (no decimals, arrays, 0, negatives, `"30abc"`).
- New effect, after the existing load effect sets `ready`:
  - runs only when `ready === true` and `m` is defined;
  - reads the freshly loaded profile via `loadProfile()` (never builds from `defaultProfile`);
  - if `loaded.minutes === m`, does nothing;
  - otherwise saves `{ ...loaded, minutes: m }` and updates local profile;
  - a `useRef` flag ensures it writes at most once per mount;
  - dependencies are primitives only: `[ready, m]`.
- Logic lives in a small pure helper `syncMomentMinutes(loaded, m)` that returns the patched profile or `null` (no write), so it is testable without rendering.

## 2. Typed geolocation result (`src/lib/native.ts`)
`getPosition()` returns:
```text
{ status: "ok", lat, lng } | { status: "denied" } | { status: "timeout" } | { status: "unavailable" }
```
- Web: error `code` 1 -> denied, 3 -> timeout, 2 -> unavailable; no `navigator.geolocation` -> unavailable.
- Native iOS: if the Capacitor error message/code clearly indicates permission denial (e.g. "denied"/"not authorized" or `checkPermissions()` reporting `denied`), -> denied; a clear timeout -> timeout; anything else -> unavailable. Never guess denied.
- Pure mapper `classifyGeoError(err)` exported for tests. No packages. `getPosition` is only called from `src/routes/nearby.tsx` (Animals, Confidence and Blueprint use their own code and stay unchanged).

## 3 + 4. Nearby location UI state (`src/routes/nearby.tsx`)
- New local state `locError: "timeout" | "unavailable" | null` next to `denied`.
- `requestLocation`:
  - increments a local `reqId` ref; on resolve, ignores the result if it is not the latest request or the screen has unmounted (`mounted` ref cleared in effect cleanup);
  - ok -> `setCoords`, `setDenied(false)`, `setLocError(null)`;
  - denied -> `setDenied(true)`, `setLocError(null)`, existing "Location is off..." text;
  - timeout/unavailable -> `setLocError(...)`, `denied` untouched (stays false).
- In the existing USE MY LOCATION card (still shown while `!coords && !denied`), show "We couldn't get your location. Tap USE MY LOCATION to try again." when `locError` is set. Retry only on tap; no automatic request.
- Pure reducer `applyLocationResult(state, result)` exported from a small module (`src/lib/location-state.ts`) so the state rules and stale-guard are tested without a browser.

## 5. Hours (`src/lib/nearby.functions.ts`)
- Remove the `weekdayDescriptions[(new Date().getDay() + 6) % 7]` lookup entirely.
- `hours: p.currentOpeningHours?.openNow === true ? "Open now" : null`.
- Explicitly proposed: remove `places.currentOpeningHours.weekdayDescriptions` from the search field mask. It is no longer read anywhere, so removing it is safe and stops fetching unused data. `places.currentOpeningHours.openNow` stays. No `regularOpeningHours`, no "Closed now", no timezone of any kind in the request, nothing stored.
- `getPlaceDetails` unchanged.

## 6. Unchanged
MORE INFO (website or Google Maps), Directions, Call, scenic caps, maxResultCount 12, resultLimit, photo filtering/order, Place-ID-only saves, zero Maps persistence, location notice, explicit USE MY LOCATION, ordinary Nearby, Meetings, Animals, Confidence, Blueprint, timer labels, AI, billing, privacy pages, packages, database, native project files.

## Exact files
- `src/routes/moment.tsx`
- `src/lib/native.ts`
- `src/lib/location-state.ts` (new, pure helper)
- `src/routes/nearby.tsx`
- `src/lib/nearby.functions.ts`
- `src/__tests__/nearby-state.test.ts` (new)
- `src/__tests__/maps-speed.test.ts` (only if a fixture asserts the old mask or weekday line)

## Exact tests (`src/__tests__/nearby-state.test.ts`, all Google/geolocation mocked)
Moment sync:
- valid m=30 with saved minutes 15 -> one write with minutes 30
- saved minutes already 30 -> no write
- missing m, m="abc", "30.5", 0, -10, [30], 45 -> validated undefined, no write
- not ready (before load) -> no write
- all other saved fields (name, triggers, contacts, interests, voice...) unchanged after write
- calling the effect logic repeatedly (rerenders) -> still exactly one write

Geolocation:
- web error code 1 -> denied; 3 -> timeout; 2 -> unavailable; missing geolocation -> unavailable
- unclassifiable native error -> unavailable
- failure then successful retry -> coords set, message cleared
- timeout and unavailable never set denied; denied does
- older failure resolving after newer success is ignored
- no location request without a tap (source check: `getPosition` only called inside `requestLocation`)

Hours:
- source no longer contains `getDay()` or indexes `weekdayDescriptions`; search mask has no `weekdayDescriptions`
- openNow true -> "Open now"; false -> null; missing -> null
- faked server clock on different weekdays (vi.setSystemTime) -> same label
- outbound request body has only the existing fields, no timezone
- hours never written to localStorage / persisted query cache
- existing maps-cache, maps-speed, maps-restore, scenic tests still pass
