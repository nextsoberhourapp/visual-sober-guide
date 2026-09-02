# Revised iOS App Store Build Plan — Next Sober Hour

Goal: add a Codemagic iOS workflow that produces a signed App Store `.ipa` for the existing app (including the native Share, Geolocation, and Haptics integrations already added). Bundle ID stays `com.mmlegacyholdings.nextsoberhour`.

## What stays untouched

- No changes to screens, wording, images, branding, navigation, subscriptions, pricing, or user flow.
- No changes to the Android workflow or Android package ID; web and Android keep working as-is.
- The native integrations remain intact: `@capacitor/share` (native iOS Share Sheet), `@capacitor/geolocation` (native iOS Geolocation), `@capacitor/haptics` (the two subtle haptic moments), all with existing web/Android fallbacks.

## 1. Dependencies and config

- Keep installed: `@capacitor/ios`, `@capacitor/share`, `@capacitor/geolocation`, `@capacitor/haptics`.
- `capacitor.config.ts` unchanged (appId `com.mmlegacyholdings.nextsoberhour`, appName "Next Sober Hour").
- The iOS Xcode project (`ios/`) is generated on the Codemagic build machine via `npx cap add ios` + `npx cap sync ios`, which wires in the three plugins automatically — same pattern as the existing Android workflow.

## 2. Signing approach — ONE method only

**Method: Codemagic automatic iOS code signing via the App Store Connect API integration.**

- Codemagic uses your App Store Connect API key to securely create/fetch the Apple Distribution certificate and the App Store provisioning profile for `com.mmlegacyholdings.nextsoberhour` on the build machine.
- No separate manual certificate/private-key handling is mixed in.

What YOU personally enter in Codemagic (one environment group, e.g. `app_store_connect`):

- `APP_STORE_CONNECT_KEY_ID` — App Store Connect API Key ID (required)
- `APP_STORE_CONNECT_ISSUER_ID` — Issuer ID (required)
- `APP_STORE_CONNECT_PRIVATE_KEY` — contents of the `.p8` API private key (required, secure)

NOT required:

- `CERTIFICATE_PRIVATE_KEY` — not needed with automatic signing; will not be referenced
- No manual upload of an Apple Distribution certificate — Codemagic fetches/creates it via the API
- No manual upload of a provisioning profile — Codemagic fetches/creates the App Store profile for the bundle ID before archive/export

## 3. Distribution settings

- `distribution_type: app_store` (App Store provisioning profile, not ad-hoc/development)
- Bundle identifier: `com.mmlegacyholdings.nextsoberhour`
- The fetched App Store provisioning profile is applied before `xcodebuild archive` / `-exportArchive`, producing a signed `.ipa` suitable for App Store Connect upload (via Transporter/Xcode — no auto-publishing in this plan)
- Unique, increasing build number on every upload: the workflow sets `CFBundleVersion` from an env var (`IOS_BUILD_NUMBER`), and when it is not set it falls back to the Codemagic build number (`$BUILD_NUMBER`), which increases automatically with every build — so each `.ipa` always has a unique, higher build number
- Marketing version (`CFBundleShortVersionString`) set from `IOS_VERSION` (e.g. `1.0`)

## 4. iOS permissions — minimal and accurate

- Keep `NSLocationWhenInUseUsageDescription` with honest text describing the existing Nearby Places feature, e.g.: "Next Sober Hour uses your location to show sober-friendly places and activities near you."
- Do NOT add `NSMicrophoneUsageDescription` — the voice features are audio playback only; the app never records or listens through the microphone.
- No other permission keys are added.

## 5. Remote updates — accurate wording (no review-bypass design)

The existing `server.url` remote-site architecture is kept as-is, but described accurately:

- Content-only updates may be delivered through the existing remote-site architecture when permitted by Apple.
- Updates that introduce or materially change app features or functionality must remain compliant with Apple App Review requirements and may require a new App Store submission.
- The iOS build process is NOT a way to bypass Apple App Review.

## 6. Workflow steps (new `ios-release` workflow in `codemagic.yaml`)

1. Instance `mac_mini_m2`, Node `v22.11.0`, Xcode latest stable, CocoaPods default
2. `npm install --legacy-peer-deps`
3. Build web app (`npm run build`) and ensure `dist/` exists
4. `npx cap add ios` (if missing) + `npx cap sync ios`
5. Generate iOS icons from the existing `resources/` assets (`npx @capacitor/assets generate --ios`)
6. Write `NSLocationWhenInUseUsageDescription` into the generated `Info.plist`
7. Apply `IOS_VERSION` / build number to the Xcode project
8. Fetch signing assets via App Store Connect API and apply the App Store profile (`distribution_type: app_store`)
9. `xcodebuild -workspace ios/App/App.xcworkspace -scheme App -archivePath ... archive` then `-exportArchive` with an App Store export options plist
10. Artifact: the signed `.ipa`

## 7. Verification

- Before you trigger Codemagic, I verify the locally-simulatable steps: `npm install`, web build, and `cap sync ios` plugin wiring.
- After the Codemagic build: confirm the `.ipa` artifact exists and is signed for App Store distribution with the correct bundle ID.

## Files changed

- `codemagic.yaml` — adds the `ios-release` workflow; the `android-release` workflow is left byte-for-byte unchanged
- `package.json` / lockfile — `@capacitor/ios` kept/added
- Optional short doc note (iOS section) with the credentials list and submission steps

READY FOR APPROVAL — NO CHANGES MADE
