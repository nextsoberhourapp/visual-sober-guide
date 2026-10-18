# Maps cache fix: already in the preview, verify only

I checked the code just now. The unused `dropMapsCache` function no longer exists in `src/routes/__root.tsx`. It was replaced in the last approved step:

- `src/lib/maps-query.ts:18` defines `dropRestoredMapsQueries(client)`. It removes only `nearby`, `confidence-nearby` and `place-details`.
- `src/routes/__root.tsx:164` runs it on the stored-results provider: `onSuccess={() => dropRestoredMapsQueries(queryClient)}`. This fires right after saved results finish restoring.

You may be looking at an older copy of the file.

## Kept
Moment, Faith, Adventures, Animals, Game Plan, Confidence challenge and help, and the date-night plan stay restored.

## Tests already in place (`src/__tests__/maps-restore.test.ts`)
- Starts from an old saved store with all three kinds of Maps results, plus Moment and Adventures, and restores it with the app's real restore step.
- After the cleanup, the Maps results are gone, and Moment and Adventures still have their contents.
- A source check confirms the app calls the cleanup when restoring finishes.
- Last run: all 110 tests pass and the code check is clean.

## If approved
No code changes. Re-run the full test suite and the code check, then report the results. All other Google Maps changes stay as they are. Nothing is published.
