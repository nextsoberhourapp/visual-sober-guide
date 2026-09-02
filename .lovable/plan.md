# iOS App Store Build for Next Sober Hour

Goal: produce a signed iOS `.ipa` of the existing app (with the new native Share, Geolocation, and Haptics plugins) ready to upload to App Store Connect. Bundle ID stays `com.mmlegacyholdings.nextsoberhour`.

## What changes

1. **Install `@capacitor/ios`** (dependency only — the `ios/` project itself is generated on the Codemagic build machine, same approach as Android).

2. **Add an `ios-release` workflow to `codemagic.yaml`** alongside the existing Android one:
   - Instance: `mac_mini_m2` (required for Xcode builds), Node `v22.11.0`.
   - Steps:
     - `npm install --legacy-peer-deps`
     - Build web app (`npm run build`) and ensure `dist/` exists (the shell loads the published site via `server.url`, same as Android)
     - `npx cap add ios` (if missing) + `npx cap sync ios` — sync automatically wires in the Share, Geolocation, and Haptics plugins
     - Generate iOS app icons from the existing `resources/` assets (`npx @capacitor/assets generate --ios`)
     - Set build version via environment variables (`IOS_BUILD_NUMBER`, `IOS_VERSION`) so each App Store upload can bump the build number
     - Fetch signing assets via App Store Connect API key, then `xcode-project use-profiles` / `xcodebuild -archive` + `-exportArchive` to produce a signed App Store `.ipa`
   - Artifacts: the `.ipa` (downloaded from Codemagic Artifacts and uploaded manually with Transporter/Xcode — no auto-publishing)

3. **Set iOS permission descriptions** in the generated `Info.plist` during the build (so App Review sees honest, specific text):
   - `NSLocationWhenInUseUsageDescription` — used by the native Geolocation plugin ("find sober-friendly spots near you")
   - No `NSMicrophoneUsageDescription` — voice features are playback-only; no mic is requested

4. **Update `ANDROID.md`-style docs** (extend or add a short iOS section) with the exact credentials list and submission steps.

## What does NOT change

- No changes to app code, design, routes, or the Android workflow.
- The app still loads the published site via `server.url`, so future Lovable publishes reach iOS users without resubmission (only plugin/native changes need a new build).

## Credentials you must add in Codemagic (environment group, e.g. `app_store_connect`)

- `APP_STORE_CONNECT_KEY_ID` — App Store Connect API key ID
- `APP_STORE_CONNECT_ISSUER_ID` — Issuer ID
- `APP_STORE_CONNECT_KEY` — the `.p8` private key (secure)
- `CERTIFICATE_PRIVATE_KEY` — private key (.p12 export password or PEM key) for the Apple Distribution certificate
- Codemagic uses these to auto-create/fetch the distribution certificate and App Store provisioning profile for `com.mmlegacyholdings.nextsoberhour`

## Before the first build, you also need

- A paid Apple Developer Program account
- The app created in App Store Connect with bundle ID `com.mmlegacyholdings.nextsoberhour`

## Verification

- Build runs green on Codemagic and produces a signed `.ipa` artifact
- I'll confirm the `ios-release` workflow passes locally-simulatable steps (npm install, web build, cap sync) before you trigger the Codemagic build

## Technical details

- Files changed: `codemagic.yaml` (new workflow), `package.json` (`@capacitor/ios`), doc note
- The Share/Geolocation/Haptics plugins are already in the app code with web/Android fallbacks; this plan only adds the iOS native project and build pipeline
- Build number strategy: bump `IOS_BUILD_NUMBER` (Codemagic env var) for each new App Store upload
