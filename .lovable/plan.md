# Add puzzle photo to "Play a board or card game" (s-board-game)

Start HEAD: 434a9a1 (newest commit is "Android 1.0.4: bring the location permissions into this build", made after the logo commit 3ba0582).

Photo check: two adults doing a jigsaw puzzle at home; no drinks, bottles, logos or text. Source 1448x1086 (4:3).

## 1. Photo
- Resize only to 1024x768 JPG (quality ~85, under 300 KB). No crop/filters.
- Upload with lovable-assets; pointer `src/assets/activities/board-game-together.jpg.asset.json`.

## 2. One card in `src/lib/library/shared.ts`
- Add one import line for the pointer.
- `s-board-game`: title "Play a board or card game" -> "Play a game or puzzle together"; `CALM_CARD` -> new photo URL.
- "Text one person, set it up" and all other values unchanged; `CALM_CARD` import kept.

## 3. Tests in `src/__tests__/batch-e-pictures.test.ts`
- Rename the existing test to "game night photo is used by exactly game-night".
- Delete only `expect(img("s-board-game")).toBe(CALM_CARD);`.
- Add one test: new photo used exactly once, only by `["s-board-game"]`, URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/board-game-together\.jpg$/`.
- Expected counts stay suggestions = 118, libraryIdeas = 67.

## Stop rule
`src/__tests__/fixtures/builtin-images.json` stores a fingerprint for `s-board-game`, and `activity-photo.test.ts` lists it. If the full test run fails because of these, I will stop and ask before changing either file.

## 4. Verify and report
Full test suite, type check, image size/KB, photo only on s-board-game, git diff shows only the listed files, 412x915 Light/Dark Preview. Report start/end HEAD, files/lines, test totals, and anything NOT VERIFIED. Preview only; no publish/merge; Android branches untouched.
