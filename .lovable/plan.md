# Hot Cocoa photo

## Photo review (done)
- Size 1448×1086 (4:3). Shows a white mug of hot cocoa with whipped cream, chocolate shavings and marshmallows on a plaid cloth, with a plant and a knit blanket, in bright daylight.
- I found no OpenArt watermark, logo, text or branding anywhere in the frame, including the corners. No alcohol cues, people or bottles.
- Nothing was cropped or painted over. The file is used exactly as you sent it.

## Change
- Upload the exact file to the app's image storage as `hot-cocoa.png`.
- The built-in idea "Hot cocoa, done properly" (Drink ideas) uses the teal placeholder now. It will show this photo instead.
- Title, description ("Any milk, slow heat"), time, saved favorites and everything else stay the same.
- No other card can pick this photo, and no other images change.

## Verify
- Add a test: only the Hot Cocoa idea uses this photo, and the photo link points to the uploaded file.
- Run the full test suite and the type check.
- On a phone-sized Preview (412×915), open the screen that shows Hot Cocoa in Light and Dark modes. Confirm the photo loads, is sharp, has no watermark and nothing is broken. Save screenshots.
- Report the files changed and the test results.

## Rules
Preview only. No publishing or merging, and the Android location branch stays untouched. I'll wait for your final approval before publishing.

## Technical details
- `lovable-assets create --file /mnt/user-uploads/Cozy_Hot_Cocoa_with_Marshmallows.png --filename hot-cocoa.png > src/assets/drinks/hot-cocoa.png.asset.json`
- `src/lib/library/shared.ts` line 94: replace `CALM_CARD` with `hotCocoaImg.url` (import the pointer).
- Add the test to `src/__tests__/batch-e-pictures.test.ts`. `photoFor()` keywords stay unchanged.
