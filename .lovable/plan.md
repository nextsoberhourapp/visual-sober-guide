# Add approved photo: Karaoke in the living room (Preview only)

## Photo check (full size)
- 1448×1086 RGB, exactly 4:3, opens cleanly.
- No brand, logo or readable text: book spines are blurred color strips, TV is a dark edge, mics and clothing plain.
- No alcohol, cups, bottles, cans or glasses.
- Crutches, knee brace and wheelchair look realistic and intact.

## Steps
1. Record the actual Git HEAD at start (last seen b0fe83a; plan-saving commits may move it).
2. Resize/convert only to 1024×768 JPG under 300 KB; upload with lovable-assets to `src/assets/activities/karaoke-home.jpg.asset.json`.
3. `src/lib/library/shared.ts` line 75, `s-karaoke-home`: replace `CALM_CARD` with the photo. Title, 'Search "karaoke" plus any song', 30 min, category and ID unchanged; keep the `CALM_CARD` import.
4. `src/__tests__/batch-e-pictures.test.ts`: add ONE test confirming only `s-karaoke-home` uses the photo, counting each activity once. Remove nothing.

## Not changed
activity-photo.ts and keywords (no karaoke/sing/music keyword), activity-photo.test.ts, library.test.ts, builtin-images.json, "Find live music tonight", duplicate-photo rule, all other cards, wording, order, saved data. Stop and ask if anything else is needed.

## Verify
Full tests + typecheck; 412×915 Light and Dark screenshots of the card on "Be around people". Report start/end commits, files, size, tests, typecheck, NOT VERIFIED items. No publishing, merging, or Android branch changes.
