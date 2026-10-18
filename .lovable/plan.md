# Built-in ID alignment: already in the preview, verify only

I checked the code again just now. `src/routes/__root.tsx` (lines 150–151) no longer uses `activityImages.suggestions` alone. It calls:

```text
migratePlacesV1(ids.builtinNshIds())   // from src/lib/builtin-ids.ts
```

You may be looking at an older version of the file.

## Shared ID list (`src/lib/builtin-ids.ts`, not a route file)
- Every `activity-images` suggestion ID (used by Pick and Moment)
- Animals: brush-pet, teach-trick, pet-photos, draw-pet, animal-videos, dog-park, cat-cafe, shelter-visit, pet-store, trail-walk
- Game Plan: gp-order, gp-props, gp-lap, gp-text, gp-hot-takes

AI-generated titles and IDs are not on the list. They count as ambiguous free text and are removed once.

## Every markLiked / markRejected call
| Place | Call | What it saves |
| --- | --- | --- |
| src/components/MomentResult.tsx:122 | markRejected(current.id) | AI title or activity-images ID |
| src/components/MomentResult.tsx:236 | markLiked(current.id) | AI title or activity-images ID |
| src/routes/pick.tsx:180 | markRejected(current.id) | AI title or activity-images ID |
| src/routes/pick.tsx:351 | markLiked(current.id) | AI title or activity-images ID |
| src/routes/animals.tsx:239 | markRejected(current.id) | AI title or one of the 10 Animals IDs |
| src/routes/animals.tsx:413 | markLiked(current.id) | AI title or one of the 10 Animals IDs |
| src/routes/game-plan.tsx:398 | markLiked(p.id) | AI play ID or one of the 5 Game Plan IDs |
| src/routes/game-plan.tsx:424 | markRejected(p.id) for each shown play | AI play ID or one of the 5 Game Plan IDs |
| src/routes/nearby.tsx:370 | markLiked(placeRef(p.id)) | place:<placeId> |
| src/routes/nearby.tsx:381 | markRejected(placeRef(p.id)) | place:<placeId> |

The only other matches are the two definitions in `src/lib/profile.ts`.

## How the one-time cleanup works now
- Keeps existing place:<id> entries.
- Turns an exact, unambiguous old saved place name into place:<id>.
- Keeps every built-in NSH ID on the shared list.
- Removes only the remaining ambiguous free text.
- Runs once, guarded by `nsh.migrations.places-v1`.

## Tests already in place (`src/__tests__/spots.test.ts`)
- A Pick/Moment suggestion ID, brush-pet and trail-walk (Animals), and gp-order and gp-hot-takes (Game Plan) all survive the cleanup. Free text is removed.
- The shared list contains all 10 Animals IDs, all 5 Game Plan IDs and every suggestion ID.
- A source check confirms every built-in `id: "..."` in animals.tsx and game-plan.tsx is on the shared list.
- Last run: all 110 tests pass and the code check is clean.

## If approved
No code changes. Re-run the full test suite and the code check, then report the results. All other Google Maps privacy, cache, photo and read-aloud rules stay unchanged. Nothing is published.
