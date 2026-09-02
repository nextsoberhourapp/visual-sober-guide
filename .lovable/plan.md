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

**Method: Codemagic CLI automatic iOS code signing using the App Store Connect API integration (`app-store-connect fetch-signing-files ... --type IOS_APP_STORE --create`).**

- Codemagic's CLI uses your App Store Connect API key to fetch (or create, with `--create`) the Apple Distribution certificate and the App Store provisioning profile for `com.mmlegacyholdings.nextsoberhour`, then imports them into a temporary keychain on the build machine.
- This is the ONLY signing method used. No manual certificate upload, no manual provisioning profile upload, no mixing with a separate manual signing approach.

What YOU personally enter in Codemagic (one secure environment group, e.g. `app_store_connect`; mark each variable as secure):

- `APP_STORE_CONNECT_KEY_IDENTIFIER` — your App Store Connect API Key ID (required)
- `APP_STORE_CONNECT_ISSUER_ID` — your App Store Connect Issuer ID (required)
- `APP_STORE_CONNECT_PRIVATE_KEY` — the contents of your `.p8` App Store Connect API private key (required, secure)
- `CERTIFICATE_PRIVATE_KEY` — **required** when `--create` may need to create a new Apple Distribution certificate.
- `APP_STORE_APPLE_ID` — your app's Apple ID (the numeric App Store Connect app identifier, required for build-number lookup)

What `CERTIFICATE_PRIVATE_KEY` is and how to create/store it:

- It is the RSA private key (PEM) that pairs with the Apple Distribution certificate. When Codemagic creates a new distribution certificate via the App Store Connect API, it generates a CSR from this key, and the resulting certificate is only usable with this matching private key.
- Generate it locally once (never in this chat, never in project files): `openssl genrsa -out ios_distribution_private_key.pem 2048`
- Copy the PEM contents and paste them into the Codemagic UI as a secure environment variable named `CERTIFICATE_PRIVATE_KEY` inside the `app_store_connect` group. Codemagic stores it encrypted; it is only exposed to build scripts on the build machine.
- Delete the local `.pem` file after saving it in Codemagic (or store it in a password manager as backup — if the key is lost and no existing certificate matches, you would need to revoke/recreate the certificate in your Apple Developer account).
- Never paste this key into app source code, the repository, or chat.

NOT required:

- No manual upload of an Apple Distribution certificate — the CLI fetches/creates it via the API
- No manual upload of a provisioning profile — the CLI fetches/creates the App Store profile for the bundle ID before archive/export

## 3. Distribution settings

- Bundle identifier: `com.mmlegacyholdings.nextsoberhour`
- The fetched App Store provisioning profile is applied before `xcodebuild archive` / `-exportArchive`, producing a signed `.ipa` suitable for App Store Connect upload (via Transporter/Xcode — no auto-publishing in this plan)
- Unique, increasing build number on every upload: the workflow queries App Store Connect for the latest uploaded iOS build number for `APP_STORE_APPLE_ID` and sets the next `CFBundleVersion` to `latest + 1`. If no iOS build has ever been uploaded, the first build number starts at `1`.
- Marketing version (`CFBundleShortVersionString`) set from `IOS_VERSION` (default `1.0`)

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
8. Automatic signing sequence (Codemagic CLI, single method):
   - `keychain initialize` — create a temporary build keychain
   - `app-store-connect fetch-signing-files "com.mmlegacyholdings.nextsoberhour" --type IOS_APP_STORE --create` — fetch or create the Apple Distribution certificate and App Store provisioning profile via the App Store Connect API key (using `CERTIFICATE_PRIVATE_KEY` if a new certificate must be created)
   - `keychain add-certificates` — import the fetched certificate + matching private key into the keychain
   - `xcode-project use-profiles` — apply the fetched App Store provisioning profile to the Xcode project
9. Resolve the next build number from App Store Connect:
   - `app-store-connect get-latest-app-store-build-number "$APP_STORE_APPLE_ID"` to fetch the latest uploaded build number, then set `CFBundleVersion` to `latest + 1` (starting at `1` if no build exists)
10. `xcodebuild -workspace ios/App/App.xcworkspace -scheme App -archivePath ... archive` then `-exportArchive` with an App Store export options plist (`method: app-store`)
11. Artifact: the signed `.ipa` (downloaded from Codemagic Artifacts; uploaded to App Store Connect manually with Transporter/Xcode — no auto-publishing)

## 7. Verification

- Before you trigger Codemagic, I verify the locally-simulatable steps: `npm install`, web build, and `cap sync ios` plugin wiring.
- After the Codemagic build: confirm the `.ipa` artifact exists and is signed for App Store distribution with the correct bundle ID.

## Files changed

- `codemagic.yaml` — adds the `ios-release` workflow; the `android-release` workflow is left byte-for-byte unchanged
- `package.json` / lockfile — `@capacitor/ios` kept/added
- Optional short doc note (iOS section) with the credentials list and submission steps

READY FOR APPROVAL — NO CHANGES MADE
