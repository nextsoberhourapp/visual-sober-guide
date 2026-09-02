# Add App Store Connect Upload to ios-release Only

After the existing successful `.ipa` generation, upload the artifact to App Store Connect without submitting for App Review.

## Exact placement in `codemagic.yaml`

### 1. `integrations` block under `ios-release > environment`

Add it as a sibling of `groups`, `node`, `xcode`, `cocoapods`, `ios_signing`, and `vars`:

```yaml
  ios-release:
    name: Next Sober Hour - iOS Release (.ipa)
    max_build_duration: 60
    instance_type: mac_mini_m2
    environment:
      groups:
        - app_store_connect
      node: v22.11.0
      xcode: latest
      cocoapods: default
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.mmlegacyholdings.nextsoberhour
      integrations:
        app_store_connect: Codemagic NSH 4
      vars:
        BUNDLE_ID: "com.mmlegacyholdings.nextsoberhour"
        IOS_VERSION: "1.0"
```

### 2. `publishing` block under `ios-release`

Add it as a sibling of `environment`, `scripts`, and `artifacts`:

```yaml
    scripts:
      ...
    artifacts:
      - /Users/builder/export/**/*.ipa
      - /Users/builder/export/*.ipa
      - /tmp/**/*.ipa
      - $CM_BUILD_DIR/export/**/*.ipa
    publishing:
      app_store_connect:
        auth: integration
        submit_to_app_store: false
```

## What this does and does not do

- Uploads the generated `.ipa` to App Store Connect after a successful build.
- Does NOT submit the app for App Review (`submit_to_app_store: false`).
- Uses the already-connected Codemagic App Store Connect integration named `Codemagic NSH 4`.

## Untouched

- The entire `android-release` workflow.
- `ios-release` signing, bundle ID, build commands, scripts, artifacts, permissions, and app files.
- No changes to screens, subscriptions, pricing, plugins, or features.
