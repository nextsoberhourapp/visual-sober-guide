# Batch R4-B1: In-app logo becomes the clock icon mark

## Baseline (checked read-only)
- HEAD is 2dc347d, working copy clean (no unsaved changes).
- src/assets/logo.png today: 256×256 RGBA (full logo with lettering). Only importer: src/components/visual.tsx (AppLogo), unchanged by this batch.

## Source file
- The original 1254×1254 "Glossy_Clockwork_only_Google.png" is NOT available: no uploads are mounted in this session and it is not in Files.
- Proposed source instead: resources/icon-foreground.png, 1024×1024 RGBA. The visible mark (alpha above 20) spans 573×499 px (box 225,262 to 798,761). The output mark is about 232 px wide, so the source is about 2.5× the output. Read only, never changed.

## Step 1: replace src/assets/logo.png
- Crop to the mark's bounding box (alpha threshold ignores the faint haze), no change to the artwork itself.
- Scale evenly (Lanczos) so the longest side is 232 px; center on a 256×256 transparent canvas, about 12 px even margin, so the sparkles and swirl clear the round white chip (rounded-full, p-0.5).
- Save as 256×256 RGBA PNG at the same path. No code, test or other file changes.

## Step 2: Play listing icon (file only)
- /mnt/documents/next-sober-hour-play-icon-512-clock.png: 512×512, 32-bit RGBA, solid white background, mark centered at about 66% of the width (same safe zone as the launcher master), so nothing important sits in the corners Google rounds off.
- Not put in the repo, not uploaded.

## Must not change
Functionality, routes, wording, photos, colors, fonts, 988 / I NEED HELP NOW / Support, billing and Plus, navigation, saved data, favicon, resources/, capacitor.config.ts, codemagic.yaml, the Android 1.0.4 release in review.

## Acceptance criteria
- git diff file list shows only src/assets/logo.png; new file is 256×256 transparent PNG.
- Full test suite and type check pass, with real counts.
- Screenshots at 412×915, Light and Dark: Home, You, In the moment (15 min), one TopBar page. Clock sharp, round, centered, not stretched or clipped, readable on the white chip.
- The 512×512 Play icon shown for review.
- NOT VERIFIED: real Android splash screen, Play Store listing, feature graphic, real Samsung.

## Old lettered logo elsewhere (report only)
- In the code: no share image (og:image / twitter:image) or apple-touch icon was found, so no social preview uses the old logo.
- In Files: next-sober-hour-play-icon-512.png, -v2.png, -v3.png, android-icon-master-1024.png, logo-check-light.png and logo-check-dark.png, each to be opened during the batch and reported if it shows lettering. nsh-pickleball-logo-free.jpg is unrelated.
- The Play Store feature graphic and the current store listing icon cannot be seen from here: NOT VERIFIED.

## Rollback
Revert to 2dc347d. No user data involved.
