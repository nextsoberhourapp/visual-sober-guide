# Built-in ID alignment: already done, verify only

The mismatch you found is already fixed in the preview, since the last approved step. Nothing is published.

## Current code (checked now)
- `src/routes/__root.tsx` calls `migratePlacesV1(ids.builtinNshIds())`. It no longer uses `activityImages.suggestions` alone.
- `src/lib/builtin-ids.ts` (a shared file, not a route) holds:
  - every `activity-images` suggestion ID (Pick and Moment)
  - 10 Animals IDs: brush-pet, teach-trick, pet-photos, draw-pet, animal-videos, dog-park, cat-cafe, shelter-visit, pet-store, trail-walk
  - 5 Game Plan IDs: gp-order, gp-props, gp-lap, gp-text, gp-hot-takes
- AI-generated titles and IDs are not in the set. They count as ambiguous free text and are removed once.
- The `nsh.migrations.places-v1` guard is unchanged, so the cleanup runs only once.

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

## Tests already in place (src/__tests__/spots.test.ts)
- One Pick/Moment suggestion ID, brush-pet and trail-walk (Animals), and gp-order and gp-hot-takes (Game Plan) survive the cleanup. Free text is removed.
- The shared set contains all 10 Animals IDs, all 5 Game Plan IDs and every suggestion ID.
- A source check confirms every built-in `id: "..."` in animals.tsx and game-plan.tsx is in the shared set.
- The earlier rules still hold: old place names become place:<id>, place:<id> is kept, ambiguous text is removed once, other profile fields are unchanged, new likes and dislikes work afterward, and the cleanup never runs again.
- Last run: all 108 tests pass and the type check is clean.

## If approved
No code changes. Re-run the full test suite and the type check, then report the results. Everything else in the Google Maps plan stays unchanged.
