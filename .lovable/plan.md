# Add the approved Warm shower photo (Preview only)

## Start
Current commit: 5224a05.

## Photo check (done at full size)
- Size 1448x1086, true 4:3. Imports cleanly.
- The two bottles in the shelf are plain pump bottles (one cream, one green). They read clearly as soap or shampoo, not liquor.
- No other bottles, cups, cans or glasses.
- No brand name, logo, label or readable text on the bottles, showerhead, curtain or window.
- The person is shown from the shoulders up, from behind.

## Changes
- Resize to 1024x768 JPG (quality ~85, under 300 KB) and convert only, with no cropping or edits. Store it through lovable-assets with a new `.asset.json` pointer, the same way as the pet store photo.
- `src/lib/library/shared.ts`, `q-shower-reset` only: swap CALM_CARD for the new photo. Title, line, 15 min, category, ID and the CALM_CARD import stay unchanged.
- `src/__tests__/batch-e-pictures.test.ts`: add ONE test confirming only `q-shower-reset` uses the new photo, counting each activity once. Nothing removed.

## Not changed
activity-photo.ts and keywords, activity-photo.test.ts, library.test.ts, builtin-images.json fixture, the duplicate-photo rule, and all other cards, wording, saved plans, favorites, settings and subscriptions. If anything else needs a change, I'll stop and ask.

## Verify
- Full tests and type check.
- 412x915, Light and Dark: "Sit quiet" with "Warm shower" on the big card and in a small "Or try" tile. The person, the water and the showerhead must be sharp and not stretched. Anything I can't check is marked NOT VERIFIED.
- Report the start and end commit, the files changed, the photo size, the test counts and the type check result.

## Rules
Preview only. No publishing or merging. The Android location branch stays untouched. Stop and wait for review.
