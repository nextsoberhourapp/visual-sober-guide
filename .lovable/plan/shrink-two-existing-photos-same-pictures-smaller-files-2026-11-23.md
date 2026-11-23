# Shrink two existing photos: same pictures, smaller files

## What I found
- **Both originals:** downloaded from the app. Their file sizes match the app's records exactly:
  - Hot cocoa: 2,478,824 bytes
  - Cooler: 2,652,749 bytes
- **Shape:** both are 1448×1086, exactly 4:3.
- **Your attached cocoa photo:** it is a different picture, very similar but not the same as the one in the app. The mug, whipped cream and marshmallows differ slightly. Your instructions say to use the exact picture already in the app, so I will **not** use the attachment.

## Start
- Record the actual Git HEAD when building starts (currently 6a13a20).

## Image
- Convert each original to JPG at 1024×768, quality 85. Resize and convert only, with no cropping, edits or color changes. Target under 300 KB each.
- Upload them with lovable-assets as new link files:
  - `src/assets/drinks/hot-cocoa.jpg.asset.json`
  - `src/assets/gameday/bring-your-own-cooler.jpg.asset.json`

## Change exactly
- Change only the import path, `.png.asset.json` to `.jpg.asset.json`, keeping the same import names:
  - `src/lib/drinks.ts` line 19, hot cocoa
  - `src/lib/library/shared.ts` line 20, hot cocoa
  - `src/routes/game-plan.tsx` line 42, cooler
- Change only these hot cocoa test lines:
  - `src/__tests__/batch-e-pictures.test.ts` line 223: the pointer path changes to `hot-cocoa.jpg.asset.json`.
  - `src/__tests__/batch-e-pictures.test.ts` line 224: `hot-cocoa\.png$` changes to `hot-cocoa\.jpg$`.
  - `src/__tests__/hot-cocoa.test.ts` line 30: `hot-cocoa\.png$` changes to `hot-cocoa\.jpg$`.
- The cooler test checks by name, not by ".png", so it stays unchanged.
- Once nothing refers to them, delete ONLY the two old `.png.asset.json` link files from the code.
- Do NOT use the asset tool's delete command. The stored PNG images stay in storage, so earlier versions still work after a rollback.

## Must not change
- Which cards use these photos: "Hot cocoa, done properly", Hot cocoa on Drink ideas (both modes), and "Bring your own drinks and snacks" on Game Plan.
- All wording, order, favorites, saved plans, settings and subscriptions.
- `src/lib/activity-photo.ts` and every other photo.
- `src/__tests__/activity-photo.test.ts`, `src/__tests__/fixtures/builtin-images.json` and every other test file.
- No test is deleted or weakened.
- If anything else needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite (run on its own) and type check.
- 412×915 Preview, Light and Dark:
  - Hot cocoa on Drink ideas, in regular and trigger-safe mode
  - "Hot cocoa, done properly"
  - "Bring your own drinks and snacks" on Game Plan
- Each photo should look the same as before, sharp and not stretched.
- Report start and end commits, every file changed, the old and new size of each photo, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched.
