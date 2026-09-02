# Fix Failed iOS Codemagic Build — Use .xcodeproj Instead of .xcworkspace

## Problem
The iOS Codemagic build failed because the script references `ios/App/App.xcworkspace`, which does not exist. This project uses Capacitor 8, which generates iOS projects with Swift Package Manager by default, so the expected build target is `ios/App/App.xcodeproj`.

## Change
Edit ONLY `codemagic.yaml`, inside the `ios-release` workflow, in the "Build release iOS archive and export .ipa" step.

Replace the `xcodebuild archive` command's `-workspace App.xcworkspace` argument with `-project App.xcodeproj`. The rest of the command stays the same.

### Before
```yaml
          xcodebuild \
            -workspace App.xcworkspace \
            -scheme App \
            -configuration Release \
            -archivePath "$ARCHIVE_PATH" \
            archive
```

### After
```yaml
          xcodebuild \
            -project App.xcodeproj \
            -scheme App \
            -configuration Release \
            -archivePath "$ARCHIVE_PATH" \
            archive
```

## What stays untouched
- No CocoaPods installation step is added.
- `xcode-project use-profiles` remains.
- Existing Apple Distribution certificate and App Store provisioning profile remain.
- Bundle ID `com.mmlegacyholdings.nextsoberhour` remains.
- All current iOS signing settings remain.
- The `android-release` workflow is not changed.
- App screens, wording, branding, navigation, subscriptions, pricing, plugins, and permissions are not changed.

## Verification
After the edit, confirm `codemagic.yaml` references `-project App.xcodeproj` in the archive step and that no other workflow or app file changed.

READY FOR APPROVAL — NO CHANGES MADE
