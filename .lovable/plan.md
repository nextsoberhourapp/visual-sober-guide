# Fix Failed iOS Codemagic Build — Add CocoaPods Install Step

## Problem
The iOS Codemagic build failed because `ios/App/App.xcworkspace` does not exist when `xcodebuild -workspace App.xcworkspace` runs.

## Root cause
`npx cap sync ios` generates the Xcode project, but CocoaPods dependencies are not installed automatically before the archive step on this runner. Running `pod install` inside `ios/App` creates the `.xcworkspace` required by the subsequent `xcodebuild` command.

## Change
Edit ONLY `codemagic.yaml`, inside the `ios-release` workflow scripts, immediately before the existing "Apply Codemagic code signing profiles" step.

Add this step:

```yaml
      - name: Install iOS CocoaPods
        script: |
          set -e
          cd ios/App
          pod install
```

## What stays untouched
- `xcode-project use-profiles`
- Existing Apple Distribution certificate / App Store provisioning profile
- Bundle ID `com.mmlegacyholdings.nextsoberhour`
- All current iOS signing settings (`ios_signing`, `app_store_connect` group variables)
- The `android-release` workflow
- App screens, wording, branding, navigation, subscriptions, pricing
- Share, Geolocation, Haptics, voice behavior
- Location permission and no microphone permission

## Verification
After the edit, confirm `codemagic.yaml` contains the new `Install iOS CocoaPods` step in the correct order and that no other workflow or app file changed.

READY FOR APPROVAL — NO CHANGES MADE
