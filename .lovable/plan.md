# Batch C: two small visual fixes (Preview only)

Starting commit: **e0cbdb6** on main. No unsaved changes. Will not publish, merge, or touch fix/android-location-permission-launch3.

## Fix 1: lighter photo cards — `src/styles.css` only
Change only `--scrim` and `--scrim-warm` (lines 109–120). Same colors as today, new stops:
- 0.85 at 0%, 0.55 at 22%, 0.15 at 50%, 0 at 75%

Check Home (hero, In the moment, Scenarios, Me), Blueprint, an opened saved plan, Game Day, Drink Ideas and the Hour timer in Light and Dark at Samsung size. If any bottom text gets hard to read, darken only the bottom stops and name the card. Before/after screenshots of Home and Blueprint.

## Fix 2: relevant, non-duplicate pictures in saved plans
- `src/lib/saved-plans.ts`: ideas get an optional `category` (only accepted if it is a known category name). Old plans without it still load. Still no image paths, contacts, places or other AI text. Add a small `pickPlanImages(ideas)` helper that walks the 4 candidates in your order (photoFor title+caption+cat, title+cat, caption+cat, category picture), takes the first not already used in the plan, else the Blueprint notebook photo.
- Relevance rule: a candidate counts only if it comes from a real keyword match or the idea's own category. With no category, if photoFor(title, caption, undefined) equals the general default photoFor("", undefined, undefined), it is not relevant, and the idea gets the Blueprint notebook picture, never the general default.
- `src/routes/blueprint.tsx`: when saving, pass each idea's category (AI ideas: `a.cat`; built-in ideas: their library category).
- `src/routes/plans.tsx`: use `pickPlanImages` instead of `photoFor(title)`.
- `activity-photo.ts` and `activity-images.ts` are used read-only.

## Tests
New `src/__tests__/batch-c-visual.test.ts` with cases 1–7 as listed, plus test 9: "Sit quietly for a while" with no category gets the Blueprint picture, not the general default. Case 8 = existing always-free, access, plus-gate and saved-plans tests. I don't expect to edit `saved-plans.test.ts`; if needed I'll say so. Then full suite + type check.

## Stop rule
If any other file needs changing (including build fixes, package files or images), I stop and ask first.

## Final report
Start/final commit and every changed file, tests 1–9 pass/fail, suite + type check counts, screenshots, and confirmation nothing was published/merged and no image changed.
