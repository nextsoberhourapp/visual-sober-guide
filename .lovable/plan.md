# Picked For You: Move FIND A VIEW NEAR ME Higher (Mobile)

Goal: on a scenic-drive card, the FIND A VIEW NEAR ME button sits right under the main card and progress row, before the "OR TRY" cards, so it's visible on a phone without scrolling.

## What changes (`src/routes/pick.tsx` only)
- When `isScenicDrive(current)` is true, render the existing FIND A VIEW NEAR ME `ActionButton` (MapPin icon, same styling) directly after the dots / "N of M" progress row and before `<AltPicks>`, wrapped in `mt-3 px-5`.
- Same action: `navigate({ to: "/nearby", search: { k: "scenic" } })`. No `markLiked`.
- In the lower button grid, the scenic branch is removed. That grid becomes: `carGuard ? FIND A PLACE NEAR ME : (isScenicDrive(current) ? nothing : TRY THIS)`. So FIND A VIEW NEAR ME renders exactly once.
- SOMETHING DIFFERENT, SURPRISE ME, LISTEN, START HERE, Change my time, Places near me now, Back: unchanged and in the same places.
- Non-scenic TRY THIS and FIND A PLACE NEAR ME: unchanged and in the same places.

## Regression test (add to `src/__tests__/scenic-drive.test.ts`)
Source checks on `pick.tsx`, matching the existing style:
- The text `FIND A VIEW NEAR ME` appears exactly once.
- It appears before `<AltPicks` in the file.
- The block holding it navigates to `/nearby` with `search: { k: "scenic" }` and has no `markLiked`.
- TRY THIS still navigates to `/hour`, and FIND A PLACE NEAR ME is still present.

Then run the full test suite and the type check, and take a phone-size (384x681) screenshot of a scenic card to confirm the button shows without scrolling.

## Not changed
Maps logic, nearby screen, privacy, AI, billing, packages, database, native files. Nothing is published.
