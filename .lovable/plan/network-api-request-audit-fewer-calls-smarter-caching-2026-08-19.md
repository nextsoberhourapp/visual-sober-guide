# Network + API request audit: fewer calls, smarter caching

Goal: same app, same screens, same flow — just fewer repeated network calls and faster reopens. No UI, copy, feature, or flow changes.

## What the code audit found

Confirmed by reading the app's data code:

1. **No app-wide cache defaults.** The query client is created with no defaults, so any request that doesn't set its own rules refetches when you switch back to the tab or remount a screen.
2. **Nothing survives a real page reload.** All AI results live in memory only. Closing and reopening the app (or a refresh) re-asks the AI for the exact same suggestions, even seconds later.
3. **Maps lookups aren't cached at all.** Three screens (Nearby, Animal lovers, Blueprint) call the places lookup from a raw effect instead of the cache layer. Every reopen = a fresh Maps request for the same location and same search, and revisiting from history re-fires it.
4. **Requests aren't actually cancelled.** Those same three lookups only ignore the answer when you leave the page — the request keeps running to completion on the server.
5. **Beta access re-check on every open.** For beta testers, a verification call fires on every single app open/refresh, even minutes apart.
6. **Voice is already good.** Clips are cached per text+voice with in-flight de-duplication and a real abort — no change needed beyond leaving it alone.
7. **AI suggestion screens are mostly correct already** (Picks, Blueprint, Moment result, Spiritual, Animal ideas, Game plan): keyed queries with a 30-minute freshness window. One tap = one call. Their weakness is only points 1–2 above.

## The fix

**A. App-wide cache rules** (`src/router.tsx`)
Set sensible defaults once: data stays fresh for 5 minutes, is kept for an hour, no refetch on window focus or reconnect, one retry. Screens that already set their own timings keep them.

**B. Remember results across reloads**
Persist the cache to the device's local storage with a 1-hour lifetime, restricted to safe non-real-time content: AI activity suggestions, blueprint plans, spiritual cards, animal ideas, places results. Reopening the app within the hour shows the last results instantly with zero network calls.
Explicitly **not** persisted: beta/subscription verification, guide and companion conversations, anything safety-critical.

**C. Route the three Maps lookups through the cache** (`src/routes/nearby.tsx`, `src/routes/animals.tsx`, `src/routes/blueprint.tsx`)
Same trigger, same UI states, same rendering — the lookup moves from a manual effect into a keyed query (key = rounded coordinates + search text), 10-minute freshness. This kills the repeat-on-reopen calls and de-duplicates identical lookups across screens.

**D. Real cancellation**
Pass the abort signal into every server call (the framework supports it), so leaving a page actually stops the in-flight request instead of letting it finish unseen.

**E. Throttle the beta re-check** (`src/lib/beta.ts`)
Keep the same behaviour — revoked or expired testers still lose access — but skip the call if it already succeeded within the last 30 minutes. Claiming a code from the beta link always verifies immediately.

## Verification before I report back

Automated browser run against a production build, phone viewport, with every API/server request counted:

- Open each main page 3 times in a row and via back/forward — expect the first open to make the calls and later opens to make none.
- Tap each choice on the picks, blueprint, spiritual and moment flows repeatedly — expect exactly one call per new choice, zero for repeats.
- Reload the app mid-session — expect cached results to render with no new AI call.
- Navigate away mid-load — confirm the in-flight request is cancelled.
- Confirm AI suggestions, voice playback, Maps results, profile data and beta/subscription access all still work, and that no screen looks different.

## Technical notes

- `QueryClient` `defaultOptions` in `getRouter`; `PersistQueryClientProvider` with a sync localStorage persister and a `dehydrateOptions.shouldDehydrateQuery` allowlist by query key prefix (adds `@tanstack/react-query-persist-client` and `@tanstack/query-sync-storage-persister`).
- Maps lookups become `useQuery` with `queryKey: ["nearby", lat.toFixed(2), lng.toFixed(2), query]`, `staleTime: 10 * 60_000`; existing `state`/`places` local state is derived from the query result so the render tree is unchanged.
- Server fn calls get `{ data, signal }` from the query function context.
- Beta throttle stores `nsh.beta.checkedAt`; failure path unchanged (keeps access when offline).
