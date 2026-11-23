# Add the approved "Watch the sky for five" photo (Preview only)

## Start
Current commit: 3a7276d.

## Photo check (done at full size)
- Size 1448x1086, true 4:3. Imports cleanly.
- Watch: the screen shows only "5:00 min", which is allowed, plus a small purple triangle that looks like a play button, not a logo. There's no brand on the face, band or case.
- Clothing (gray zip hoodie, white top) and jewelry (hoop earrings, cross necklace) carry no brands or logos.
- No other readable text. No alcohol, cups, bottles, cans or glasses anywhere, including the porch (only a lamp, flowers and a chair).

## Changes
- Resize to 1024x768 JPG (quality ~85, under 300 KB) and convert only, with no cropping or edits. Store it through lovable-assets with a new `.asset.json` pointer.
- `src/lib/library/shared.ts`, `q-window-sky` only: swap CALM_CARD for the new photo. Title, line, 5 min, category, ID and the CALM_CARD import stay unchanged.
- `src/__tests__/batch-e-pictures.test.ts`: remove only "q-window-sky" from the "calm teal card where no photo truly fits" list, and add ONE test confirming only `q-window-sky` uses the new photo, counting each activity once.

## Not changed
activity-photo.ts and its keywords, activity-photo.test.ts, library.test.ts, the builtin-images.json fixture, and the duplicate-photo rule. "Look for three stars" stays teal, and every other Sit quiet card, wording, saved plan, favorite, setting and subscription stays as it is. If anything else needs a change, I'll stop and ask.

## Verify
- Full tests and type check.
- 412x915, Light and Dark: "Sit quiet" (time 5 min) with "Watch the sky for five" on the big card and in a small "Or try" tile. Her face, the sky and the watch must be sharp and not stretched. Anything I can't check is marked NOT VERIFIED.
- Report the start and end commit, the files changed, the photo size, the test counts and the type check result.

## Rules
Preview only. No publishing or merging. The Android location branch stays untouched. Stop and wait for review.
