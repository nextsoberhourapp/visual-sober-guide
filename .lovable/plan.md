# Fix the iOS .ipa export step only

The archive succeeds; only `-exportArchive` fails because the hand-written `ExportOptions.plist` has no `provisioningProfiles` mapping, so Xcode has no profile to use for `App.app`.

## What the build environment actually requires

`xcode-project use-profiles` (already in the workflow, unchanged) does two things on the Codemagic machine:

1. Applies the fetched App Store profile to the Xcode project.
2. Writes a ready-made export options plist to `$HOME/export_options.plist`.

That generated plist already contains the exact values Xcode needs:

```text
signingStyle       = manual
teamID             = <your Apple team id>
signingCertificate = Apple Distribution
method             = app-store-connect
provisioningProfiles:
    com.mmlegacyholdings.nextsoberhour = <Apple provisioning profile NAME>
```

So the answer to the open question: the value Xcode requires is the **Apple provisioning profile name** as it exists in the profile itself — not the Codemagic reference label `Next_Sober_Hour_App_Store`, and not a UUID. Rather than hardcode a name that could drift, the workflow should consume the plist that `use-profiles` already generated from the real profile it applied.

## Exact proposed change

In `codemagic.yaml`, step **"Apply Codemagic code signing profiles"** and step **"Build release iOS archive and export .ipa"** only:

1. In the signing step, explicitly generate the export options plist:

```yaml
xcode-project use-profiles --export-options-plist "$HOME/export_options.plist"
```

2. In the build/export step, delete the `cat > "$CM_BUILD_DIR/ExportOptions.plist" <<EOF ... EOF` heredoc block (the one with `<key>method</key><string>app-store</string>`).
3. Change the export command's plist argument from the deleted file to the generated one, and print the generated plist before exporting so the next build log shows the resolved profile mapping:

```yaml
/usr/libexec/PlistBuddy -c "Print" "$HOME/export_options.plist"

xcodebuild \
  -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportOptionsPlist "$HOME/export_options.plist" \
  -exportPath "$EXPORT_PATH"
```

Do not manually overwrite `:method` with PlistBuddy unless the generated plist contains an outdated or invalid value. The `use-profiles` generated plist is expected to already contain the correct `method`, `signingStyle`, `teamID`, `signingCertificate`, and `provisioningProfiles` mapping for `com.mmlegacyholdings.nextsoberhour`.

## Untouched

Archive command, `ios_signing`, certificate, provisioning profile, bundle ID `com.mmlegacyholdings.nextsoberhour`, build-number lookup, artifacts, the whole `android-release` workflow, and every app file, screen, subscription, plugin, and permission.
