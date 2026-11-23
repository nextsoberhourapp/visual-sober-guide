# Keep the man's head fully visible on "Cook dinner with someone"

## Why it's cut
The big card is wider than the 4:3 photo, so the app fills it by trimming equally from the top and bottom. That trim takes off the top of the man's head. No card has its own photo position today, and adding one would mean changing the card layout. So the smallest safe fix is to change only the photo file.

## Change
1. From the same original upload, make a new 1024x704 JPG with high-quality resizing, quality about 85, under 300 KB. Keep the full top of the picture and trim about 64 px from the bottom only (part of the stove and pot base). No other edits.
2. Upload it with lovable-assets under the same name, `cooking-together.jpg`, and overwrite the pointer file `src/assets/activities/cooking-together.jpg.asset.json`. The old stored image stays in storage, so rolling back still works.
3. No code changes. `shared.ts` and the existing test stay as they are. The test's link check still matches the same file name.

If the head is still trimmed after this, I'll stop and ask rather than touch the card layout.

## Verify
- Run the full test suite and the type check.
- At 412x915, Light and Dark: confirm the man's whole head and the pot both show on the big card, with no stretching. I'll also try to check the small tile, and mark it NOT VERIFIED if I can't reach it.
- Report start and end commit, changed files and the test totals.

Preview only. No publishing, merging, Android build or location-branch changes.
