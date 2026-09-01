# Google Play icon fix (icon only)

Nothing in the app changes — no pages, text, navigation, features, package name, or app name. This only replaces the Android icon artwork so the on-device launcher icon matches the Next Sober Hour icon in the Play Store listing.

## Why the icon is currently wrong

The Android project is not stored in the repo — Codemagic generates it fresh on every build with `npx cap add android`. That generation ships Capacitor's default gray/blue placeholder icon, so the installed app icon never matched your branding.

## The fix

1. Add a high-resolution source icon at `resources/icon.png` (1024x1024), created from the existing Next Sober Hour logo (`src/assets/logo.png`) upscaled and placed on the app's dark background so it reads cleanly at small sizes and has no transparency (Google Play requires an opaque 512x512 store icon).
2. Add `resources/icon-foreground.png` and `resources/icon-background.png` for the Android adaptive icon (round, squircle, and themed launchers), using the same mark and background color `#1a1f26`.
3. Add one step to `codemagic.yaml`, after `npx cap sync android` and before the Gradle build, that runs `@capacitor/assets` to generate every launcher density, the adaptive icon layers, and the round icon into the generated `android/` project.
4. Export a 512x512 PNG copy to `/mnt/documents/` for you to upload as the Play Store listing icon, so both icons come from the exact same artwork.

## What you do after this

- Bump `ANDROID_VERSION_CODE` (and optionally `ANDROID_VERSION_NAME`) in Codemagic, start a new build, download the new `.aab`.
- In Play Console, upload the new `.aab` and set the store listing icon to the exported 512x512 PNG.

## Technical notes

- Generation uses `npx @capacitor/assets generate --android` with `--iconBackgroundColor "#1a1f26"`.
- No `android/` folder is committed; icons are produced at build time, so they can never drift from the source artwork.
- `capacitor.config.ts`, app name, package ID, signing, and workflow structure are untouched.
