# Add App Store Connect Upload to ios-release Only (Corrected Placement)

After the existing successful `.ipa` generation, upload the artifact to App Store Connect without submitting for App Review.

## Corrected structure for `ios-release` in `codemagic.yaml`

```yaml
  ios-release:
    name: Next Sober Hour - iOS Release (.ipa)
    max_build_duration: 60
    instance_type: mac_mini_m2

    integrations:
      app_store_connect: Codemagic NSH 4

    environment:
      groups:
        - app_store_connect
      node: v22.11.0
      xcode: latest
      cocoapods: default
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.mmlegacyholdings.nextsoberhour
      vars:
        BUNDLE_ID: "com.mmlegacyholdings.nextsoberhour"
        IOS_VERSION: "1.0"

    scripts:
      # ALL EXISTING IOS SCRIPTS REMAIN UNCHANGED

    artifacts:
      # ALL EXISTING IPA ARTIFACT PATHS REMAIN UNCHANGED

    publishing:
      app_store_connect:
        auth: integration
        submit_to_app_store: false
```

## What changed from the previous plan

- `integrations.app_store_connect` is now at the `ios-release` workflow level, as a sibling of `environment`, `scripts`, `artifacts`, and `publishing`.
- It is no longer nested inside `environment`.

## What this does and does not do

- Uploads the generated `.ipa` to App Store Connect after a successful build.
- Does NOT submit the app for App Review (`submit_to_app_store: false`).
- Uses the already-connected Codemagic App Store Connect integration named `Codemagic NSH 4`.

## Untouched

- The entire `android-release` workflow.
- `ios-release` signing, bundle ID, build commands, scripts, artifacts, permissions, and app files.
- No changes to screens, subscriptions, pricing, plugins, or features.
