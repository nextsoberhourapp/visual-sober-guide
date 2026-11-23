# Replace the app logo and Google Play icon (Preview only)

Source: your attached "Glossy_NSH_Sober_Hour_Google.png" — 1254×1254 PNG, 1.3 MB, transparent background. Used exactly as is: only resized, never redrawn, recolored or cropped.

## 1. App logo (top of every screen)
- Replace the small logo shown at the top of Home, Myself, In the moment, Game Plan and the Beta page with the new logo, resized to 256×256 PNG.
- The size and position on screen stay the same. Only the picture changes.

## 2. Browser tab icon
- Replace the small tab icon with the new logo at 64×64.

## 3. Google Play icon
- Store listing icon: a 512×512 PNG of the new logo, saved to Files for you to upload in Play Console yourself. Google Play needs a solid background for this icon, so it gets a flat white background behind the circle.
- Launcher icon files used by the Android build (the master icon, the foreground layer and the white background layer) are replaced with the new logo.
- Important: the icon on people's phones only changes after a new Android build is uploaded to Google Play. Per your rule, I will not make or upload any Android build. The new files just sit ready for whenever you decide.

## Must not change
Colors, fonts, buttons, pages, wording, photos, subscriptions, voice, saved plans, favorites, settings, and the Android location branch.

## Verify
- Full tests and type check.
- Phone size 412×915, Light and Dark: the new logo on Home and Myself, sharp, round and not stretched.
- The 512×512 Play icon shown to you for review.
- Report start and end commit (currently 18d13f7), every file changed, and NOT VERIFIED for anything I can't check (for example the real phone launcher icon).

## Rules
Preview only. No publishing, no merging, no Android build. Stop and wait for your review.

## Technical details
- `src/assets/logo.png` replaced (256×256, transparent); `AppLogo` in `src/components/visual.tsx` unchanged.
- `public/favicon.png` replaced (64×64); `__root.tsx` link already points to it.
- `resources/icon.png`, `resources/icon-foreground.png` (logo padded to the adaptive safe zone), `resources/icon-background.png` kept flat white.
- Play listing icon: `/mnt/documents/next-sober-hour-play-icon-512-v3.png`.
