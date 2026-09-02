# iOS signing switch — Codemagic Code Signing Identities

Change scope: the signing pieces of the `ios-release` workflow in `codemagic.yaml` only. Nothing else in the file, the app, or the Android workflow is touched.

## What changes and why

1. `codemagic.yaml` lines 143-149 (the `app_store_connect` group comment block)
   - Remove the `CERTIFICATE_PRIVATE_KEY` line from the comment list.
   - Keep `APP_STORE_CONNECT_KEY_IDENTIFIER`, `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_PRIVATE_KEY`, `APP_STORE_APPLE_ID`.
   - Why: with Code Signing Identities, Codemagic pulls the Apple Distribution certificate already stored in your account; no private key is needed to create one.

2. `codemagic.yaml` under `ios-release: environment:` (after `cocoapods: default`, before `vars:`)
   - Add:
     ```yaml
     ios_signing:
       distribution_type: app_store
       bundle_identifier: com.mmlegacyholdings.nextsoberhour
     ```
   - Why: this is the declarative YAML method. Codemagic fetches/creates the App Store provisioning profile using your App Store Connect API key and uses your stored distribution certificate, then installs both into the build keychain automatically.

3. `codemagic.yaml` lines 215-221 (the "Set up automatic iOS signing" script)
   - Delete `keychain initialize`, `app-store-connect fetch-signing-files ... --create`, and `keychain add-certificates`.
   - Why: `ios_signing` performs all three automatically before the scripts run. Running them again would re-create or duplicate certificates.
   - Keep the step, reduced to `xcode-project use-profiles` (Codemagic still requires this to apply the fetched profile to the generated Capacitor Xcode project). Rename the step to "Apply iOS signing profiles".

## What stays exactly as-is

- Bundle ID `com.mmlegacyholdings.nextsoberhour`
- `IOS_VERSION`, the App Store build-number lookup via `APP_STORE_APPLE_ID`
- Web build, `cap add ios` / `cap sync ios`, icon generation, Info.plist location permission (no microphone key)
- `xcodebuild archive` + `-exportArchive` with `method: app-store`, `.ipa` verification, artifacts
- The whole `android-release` workflow, and all app screens, wording, branding, navigation, subscriptions, Share/Geolocation/Haptics/voice

## Docs follow-up

`IOS.md` Step 3 (creating `ios_distribution_private_key.pem`) and the `CERTIFICATE_PRIVATE_KEY` row in the Step 4 table are replaced with a short note: upload/keep your Apple Distribution certificate in Codemagic → Team/Personal settings → Code signing identities, and confirm the App Store Connect API key integration is enabled.
