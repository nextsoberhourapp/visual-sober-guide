# Google Play launcher icon fix (icon only)

Nothing in the app changes — no pages, text, navigation, features, app name, package ID, or signing. Only the icon artwork used by the Android build.

## Why the icon didn't match

The Android project isn't stored in the repo; the build creates it fresh each time, and the icon artwork currently in `resources/` was rebuilt from the small 256px logo copy inside the app rather than from the exact file you uploaded to the Play listing. Result: the on-device icon doesn't visually match the store icon.

## What you send me

Upload the exact icon PNG you used for the Google Play Store listing (512x512 or larger). That file becomes the single master source — no recoloring, no restyling, no dark background added.

## The fix

1. Save your uploaded artwork as the master at `resources/icon.png`, resized to 1024x1024, keeping the white background exactly as it appears in the Play listing (Play requires no transparency).
2. Regenerate `resources/icon-foreground.png` (the mark, inset so Android's circle/squircle crop never clips it) and `resources/icon-background.png` (flat white), both from the same master file — so legacy, round, and adaptive icons all come from one artwork.
3. `codemagic.yaml` already runs `@capacitor/assets generate --android` with a white background after the Capacitor sync, so every launcher density, the round icon, and the adaptive layers get stamped from the new master. No workflow changes needed beyond confirming it points at the updated files.
4. Export a 512x512 PNG copy of the same master to `/mnt/documents/` for the Play listing, so store and device icons are provably identical.
5. Visually verify the generated icon at launcher sizes (48px, 72px, 192px) and under circular and squircle crops before handing it back.

## About the new AAB

The signed `.aab` cannot be produced inside Lovable — Google Play signing requires the Android SDK and your keystore, which live only in Codemagic. After I commit the icon fix:

1. In Codemagic, bump `ANDROID_VERSION_CODE` (e.g. 2 → 3) and optionally `ANDROID_VERSION_NAME`.
2. Start the **Next Sober Hour - Android Release (.aab)** workflow.
3. Download `app-release.aab` from the Artifacts panel and upload it in Play Console.
4. Set the store listing icon to the exported 512x512 PNG.

I'll include these steps written out again when the change is done.

## Technical notes

- Files touched: `resources/icon.png`, `resources/icon-foreground.png`, `resources/icon-background.png`, and a note in `ANDROID.md` about bumping the version code. No source, route, config, or `capacitor.config.ts` changes.
- Adaptive foreground is inset to roughly 66% of the canvas so the safe zone is respected.
- `--iconBackgroundColor "#ffffff"` stays as-is; no `#1a1f26` background is introduced.
