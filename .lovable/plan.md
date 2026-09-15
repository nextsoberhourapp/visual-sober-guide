# Update Only the iOS Signing Profile Reference for the Next Build

Pin the next iOS build to the newly fetched Codemagic provisioning profile
`Next_Sober_Hour_App_Store_Curre` for bundle ID
`com.mmlegacyholdings.nextsoberhour`, instead of relying only on automatic
matching by distribution_type + bundle_identifier.

## 1. Old iOS signing configuration (current file)

`environment.ios_signing` (kept unchanged — this is the Apple Distribution
certificate reference the user said to keep):

```yaml
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.mmlegacyholdings.nextsoberhour
```

Profile-application step, `ios-release` → "Apply Codemagic code signing
profiles" (currently lets Codemagic auto-pick any matching profile):

```yaml
      - name: Apply Codemagic code signing profiles
        script: |
          set -e
          xcode-project use-profiles --export-options-plist "$HOME/export_options.plist"
```

## 2. New profile-application step (the only change)

The existing step gains an explicit `--profile` argument that forces
Codemagic to apply the `Next_Sober_Hour_App_Store_Curre` profile for
`com.mmlegacyholdings.nextsoberhour`. The certificate, `ios_signing` block,
export-options plist generation, archive/export commands, build-number logic,
and App Store Connect upload all stay exactly as they are.

```yaml
      - name: Apply Codemagic code signing profiles
        script: |
          set -e
          xcode-project use-profiles \
            --profile='{"Next_Sober_Hour_App_Store_Curre":{"com.mmlegacyholdings.nextsoberhour":null}}' \
            --export-options-plist "$HOME/export_options.plist"
```

This is Codemagic's documented `xcode-project use-profiles --profile` syntax:
a mapping of stored profile name → bundle ID. With it, the signing step uses
only `Next_Sober_Hour_App_Store_Curre` for this bundle ID and the generated
export options plist carries that same profile into `xcodebuild -exportArchive`.

## 3. Confirmation of scope

- Only that one script step in the `ios-release` workflow changes.
- No other workflow, step, certificate, bundle ID, entitlement, build-number
  logic, or app code changes.
- The old `Next_Sober_Hour_App_Store` profile is not deleted — both profiles
  remain stored in Codemagic.
- No Android changes, no app/web code changes, no website publish needed.
- No build is started by this change; the user triggers Build 6 in Codemagic.

## Notes for Build 6 verification

- The build log for "Apply Codemagic code signing profiles" will name the
  profile it applied — it must read `Next_Sober_Hour_App_Store_Curre`.
- If that build still returns zero StoreKit products, the developer-side
  TN3186 checklist is exhausted and the next step is Apple App Store
  Commerce support.
