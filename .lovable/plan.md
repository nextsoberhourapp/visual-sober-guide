# Switch iOS signing to the newly fetched provisioning profile (Codemagic Code Signing Identities method)

Change only the `ios_signing` block in `codemagic.yaml`. Nothing else changes. No build is started.

## 1. Certificate Reference name — NOT verifiable from the project

`codemagic.yaml` never names a certificate. The only signing configuration in the project is:

```yaml
ios_signing:
  distribution_type: app_store
  bundle_identifier: com.mmlegacyholdings.nextsoberhour
```

Certificate and provisioning-profile Reference names are stored in Codemagic's Code Signing Identities (Teams > iOS / code signing identities), which is outside this project and cannot be read from here. So the certificate Reference name `Next Sober Hour Distribution` cannot be confirmed character-for-character from the current project/build configuration — it must be read from the Codemagic UI. The plan below assumes it; if the Codemagic UI shows any difference (spelling, case, trailing characters), that exact value is used instead.

## 2. Exact old ios_signing block (codemagic.yaml lines 156-158)

```yaml
ios_signing:
  distribution_type: app_store
  bundle_identifier: com.mmlegacyholdings.nextsoberhour
```

## 3. Exact corrected ios_signing block

```yaml
ios_signing:
  provisioning_profiles:
    - Next_Sober_Hour_App_Store_Curre
  certificates:
    - Next Sober Hour Distribution
```

This is Codemagic's documented "select specific stored signing files by Reference name" form. `distribution_type` and `bundle_identifier` are removed because the explicit profile reference already pins the App Store profile for `com.mmlegacyholdings.nextsoberhour`.

## 4. Profile-application step — unchanged

```yaml
- name: Apply Codemagic code signing profiles
  script: |
    set -e
    xcode-project use-profiles --export-options-plist "$HOME/export_options.plist"
```

No `--profile` flag is added. With exactly one profile selected in `ios_signing`, `use-profiles` applies that profile and writes the export options plist as before.

## 5. Explicitly not changed

- Certificate itself, bundle ID, build-number logic, publishing/upload integration ("Codemagic NSH 4", submit_to_app_store: false)
- Product IDs, prices, free trial, subscription group, App Store Connect
- NativePurchases loader, diagnostics v4, Plus screen, entitlement logic
- server.url, allowNavigation, Safari-launch fix, permissions, Capacitor versions
- Android workflow, unrelated screens, branding
- Neither provisioning profile is deleted from Codemagic

## Verification

- Show the final `ios_signing` block back in chat after the edit.
- No type-check needed (YAML config only, no code touched).
- No Codemagic build is started — Build 6 waits for your explicit go-ahead.
