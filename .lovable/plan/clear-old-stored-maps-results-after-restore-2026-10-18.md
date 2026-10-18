# Clear old stored Maps results after restore

Confirmed: `src/routes/__root.tsx` defines `dropMapsCache()`, but nothing calls it. The `PersistQueryClientProvider` has no `onSuccess`. Old Maps results saved by an earlier version could therefore come back from `nsh.query-cache` on the first launch after the update. They would be dropped at the next save, but only after being restored and possibly shown.

## Changes
1. `src/lib/maps-query.ts`: add `dropRestoredMapsQueries(client: QueryClient)`. It removes only queries whose first key is `nearby`, `confidence-nearby` or `place-details` (the existing `MAPS_QUERY_KEYS`).
2. `src/routes/__root.tsx`: replace the unused `dropMapsCache` with `onSuccess={() => dropRestoredMapsQueries(queryClient)}` on `PersistQueryClientProvider`. This runs right after stored results are restored.
3. No change to which keys are saved. All non-Maps stored results stay: adventures, moment, faith, animals, game-plan, blueprint-plan, confidence-challenge and confidence-help.

## Test (new `src/__tests__/maps-restore.test.ts`)
- Build an OLD stored cache in fake phone storage under `nsh.query-cache`. It holds `nearby`, `confidence-nearby` and `place-details` entries, plus `moment` and `adventures` entries, all marked successful and recent.
- Restore it into a real `QueryClient` with the app's own persister and max age, then run `dropRestoredMapsQueries`.
- After the restore, all three Maps queries are gone, while `moment` and `adventures` are still there with their data.
- A source check confirms `__root.tsx` passes `dropRestoredMapsQueries` to the provider's `onSuccess`.
- Run the full test suite and the type check.

## Unchanged
`builtinNshIds()`, the one-time migration guard, ID-only saved spots, no new Places storage, location notices, attribution, the photo reference staying on the server, and Maps content kept out of read-aloud. Nothing is published.
