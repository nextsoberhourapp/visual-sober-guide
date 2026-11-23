# Game Day header photo: "Me at the game" (Preview only)

## Photo check (full size, done before planning)
- Maroon cap: white patch with a letter-like mark. **You accepted it as is.**
- Raised fist (woman, top left): soft white shape (napkin or popcorn), not a cup, can or bottle.
- No alcohol anywhere, including the background crowd.
- Scoreboard and signs are fully blurred, with no readable team name, logo, ad or text.
- 1448 x 1086 RGB, a true 4:3 shape.

## Steps
1. Record the actual Git HEAD at the start. It was 1eb1630 when I checked; plan-only automatic commits may move it.
2. Convert to JPG and resize to 1024 x 768, under 300 KB. Resize and convert only: no cropping and no edits.
3. Upload with lovable-assets and add the pointer `src/assets/gameday/me-at-the-game.jpg.asset.json`, the same way as the pet store photo.
4. `src/routes/gameday.tsx`: in the "Me at the game" header only, change `src={CALM_CARD}` to the new photo. Keep the title, Trophy icon, scrim and size unchanged. Remove the `CALM_CARD` import only if nothing else uses it (today it's used only on that line).
5. `src/__tests__/batch-e-pictures.test.ts`: add one test checking that the Game Day header uses the new photo and that no other screen or idea uses it. No existing test gets deleted or weakened.

## Must not change
Other Game Day photos and buttons ("Order this", "Pick your spot" and the rest), `src/lib/activity-photo.ts` and its keywords, the duplicate-photo rule, and all wording, order, saved plans, favorites, settings and subscriptions. If any other file needs a change, I'll stop and ask.

## Verify
- Full test suite and type check.
- Game Day at phone size (412 x 915), with 2 screenshots in Light and Dark mode. The fans should be visible, sharp and not stretched, and "Me at the game" should be readable.
- Report: start and end commits, every file changed, final photo size, tests passed/failed/skipped and the type check result. Anything I couldn't check will be marked NOT VERIFIED.

Preview only. No publishing or merging, and the Android location branch stays untouched. I'll stop for your review when done.
