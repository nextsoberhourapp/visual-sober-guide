# Google Play build via Capacitor + Codemagic

No page, feature, image, text, navigation, or branding change. Only build configuration files are added.

## Current state (verified)

- Capacitor is installed: `@capacitor/core`, `@capacitor/android`, `@capacitor/cli` (v8).
- `capacitor.config.ts` already has app name **Next Sober Hour** and package ID **com.mmlegacyholdings.nextsoberhour**, dark launch background, and loads your published site full screen.
- There is **no `android/` folder** in the project, and one cannot be generated here — `npx cap add android` needs the Android SDK, which does not exist in this environment. Rather than fake it, the build pipeline will generate it automatically on every Codemagic run. That is the standard, supported approach and keeps the repo clean.

## What gets added

1. **`codemagic.yaml`** at the repo root, with one workflow (`android-release`) that:
   - installs dependencies (`npm ci`)
   - builds the existing web app (`npm run build`) and creates the `dist` folder Capacitor expects
   - runs `npx cap add android` (if absent) and `npx cap sync android`
   - writes the keystore from Codemagic environment variables into `android/key.properties` and wires release signing into `android/app/build.gradle`
   - runs `./gradlew bundleRelease`
   - publishes `android/app/build/outputs/bundle/release/*.aab` as a downloadable artifact
   - has **no Google Play publishing step**
2. **`ANDROID.md`** updated with the Codemagic steps (replacing the current Android Studio walkthrough).

No secrets in the repo. The keystore and its passwords live only in a Codemagic environment group named `google_play_signing`, referenced by variable name.

## What you do in Codemagic (after approval, and after I push)

1. Codemagic → Add application → GitHub → `nextsoberhourapp/visual-sober-guide` → branch `main`.
2. Codemagic → your app → Settings → **Code signing identities → Android keystores** → Generate/Upload a keystore. Save the file and passwords permanently — Google Play requires the same key for every future update.
3. Codemagic → Environment variables → group `google_play_signing`, add: `CM_KEYSTORE` (secure file), `CM_KEYSTORE_PASSWORD`, `CM_KEY_ALIAS`, `CM_KEY_PASSWORD` — all marked **Secure**.
4. Start build → workflow **android-release** → download the `.aab` from the Artifacts panel.
5. Upload it manually in Google Play Console → Production → Create new release.

## Technical notes

- The Android project is regenerated per build, so the repo never carries the `android/` folder; signing config is injected at build time from env vars.
- Because the shell loads the published site, `webDir: dist` only needs to exist for the CLI; the build step ensures it does.
- Changes are pushed to the existing `main` branch via the current GitHub connection.
