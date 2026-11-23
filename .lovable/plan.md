# Replace the app logo and Google Play icon (Preview only)

Two source files, used exactly as they are (only trimmed of empty transparent space and resized where stated, never redrawn, recolored or cropped):
- FULL LOGO: "Glossy_NSH_Sober_Hour_Google.png" — 1254×1254 PNG, transparent background (received).
- ICON MARK: "nsh-icon-foreground-1024.png" — clock and arrow only, no words. Not received yet: it did not come through with your message. Please attach it before I build. Building stops if it is missing, not 1024×1024, or not transparent.

The FULL LOGO is never used for the tab icon or any Android launcher icon file.

## 1. App logo (top of every screen) — FULL LOGO
- Trim only the empty transparent margin so the ring reaches the edges, then resize to 256×256, transparent. No part of the logo itself is cropped.
- Shown at the top of Home, Myself, In the moment, Game Plan and the Beta page. The size and position on screen stay the same. Only the picture changes.

## 2. Browser tab icon — ICON MARK
- Trim only its empty transparent margin, then center it on a 64×64 transparent square with a small even margin.

## 3. Android launcher icon files — ICON MARK
- Foreground layer: the ICON MARK exactly as attached, 1024×1024, transparent. No trimming, padding or resizing.
- Master icon: the ICON MARK exactly as attached, placed on a solid white 1024×1024 background.
- Background layer: unchanged (plain white).
- Important: the icon on people's phones only changes after a new Android build is uploaded to Google Play. Per your rule, I will not make or upload any Android build. The new files just sit ready for whenever you decide.

## 4. Google Play store icon — FULL LOGO
- A 512×512 PNG of the FULL LOGO on a flat white background, saved to Files for you to upload in Play Console yourself.

## Must not change
Colors, fonts, buttons, pages, wording, photos, subscriptions, voice, saved plans, favorites, settings, and the Android location branch.

## Verify
- Full tests and type check.
- Phone size 412×915, Light and Dark: the new logo on Home and Myself, sharp, round and not stretched.
- The tab icon, the launcher icon files and the 512×512 Play icon shown to you for review.
- Report start and end commit (currently 18d13f7), every file changed, and NOT VERIFIED for anything I can't check (for example the real phone launcher icon).

## Rules
Preview only. No publishing, no merging, no Android build. Stop and wait for your review.

## Technical details
- `src/assets/logo.png` replaced (FULL LOGO, trimmed, 256×256, transparent); `AppLogo` in `src/components/visual.tsx` unchanged.
- `public/favicon.png` replaced (ICON MARK, trimmed, centered on 64×64 transparent); `__root.tsx` link already points to it.
- `resources/icon-foreground.png` = ICON MARK copied byte-for-byte.
- `resources/icon.png` = ICON MARK composited on solid white 1024×1024.
- `resources/icon-background.png` unchanged.
- Play listing icon: `/mnt/documents/next-sober-hour-play-icon-512-v3.png` (FULL LOGO on white).
