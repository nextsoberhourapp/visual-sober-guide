# Add approved photo: Game Plan "Sports bar" (Preview only)

## Photo check (done at full size)
- 1448x1086 RGB, exactly 4:3, imports cleanly.
- No alcohol: no beer, glasses, cups, cans, bottles, taps or bar shelves, including the background. Only a popcorn bowl, a chip basket and napkins on the table.
- No brand name, logo, team name, scoreboard text or readable text, including the TV screen and clothing.

## Steps
1. Record the actual Git HEAD at start (currently 3fe6941).
2. Resize to 1024x768 JPG under 300 KB (resize and convert only, no cropping or edits). Store with lovable-assets as `src/assets/gameday/sports-bar.jpg.asset.json`, same as the restaurant photo.
3. `src/routes/game-plan.tsx` line 86: change only `image: CALM_CARD` to the new photo's url. Keep value "at a sports bar", label "Sports bar", icon Tv, same single line. Add the pointer import. Keep the CALM_CARD import.
4. `src/__tests__/batch-e-pictures.test.ts`: add ONE test confirming "at a sports bar" uses the new photo and no other choice or idea does. Remove nothing.

## Will not change
Any other test file, `activity-photo.ts` keywords, the duplicate-photo rule, other Game Plan photos, "Make team-color mocktails", wording, order, saved plans, favorites, settings, subscriptions. If anything else needs a change, I stop and ask.

## Verify
Full test suite and typecheck; Game Plan at 412x915 in Light and Dark (2 screenshots) showing friends, snacks and TV sharp and not stretched, "Sports bar" and TV icon readable. Report start/end commit, files changed, photo size, tests, typecheck, NOT VERIFIED items.

Preview only. No publishing, merging, or Android location branch changes.
