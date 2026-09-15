# Update only the iOS signing reference in codemagic.yaml

## What changes

One edit, in `codemagic.yaml`, inside the `ios-release` workflow's `environment` section.

**Current block (lines 156-158):**

```yaml
      ios_signing:
        distribution_type: app_store
        bundle_identifier: com.mmlegacyholdings.nextsoberhour
```

**Replacement block:**

```yaml
      ios_signing:
        provisioning_profiles:
          - Next_Sober_Hour_App_Store_Curre
        certificates:
          - Next Sober Hour Distribution
```

This tells Codemagic to use the stored certificate Reference "Next Sober Hour Distribution" and the freshly fetched App Store provisioning profile Reference "Next_Sober_Hour_App_Store_Curre" (for bundle ID com.mmlegacyholdings.nextsoberhour) instead of auto-matching by distribution type + bundle identifier.

## What stays exactly as it is

- The profile-application step (lines 250-253) is unchanged:

```yaml
      - name: Apply Codemagic code signing profiles
        script: |
          set -e
          xcode-project use-profiles --export-options-plist "$HOME/export_options.plist"
```

  No `--profile` argument is added.
- Bundle ID, product IDs, prices, free trial, subscription group, App Store Connect, NativePurchases loader, diagnostics v4, Plus screen, entitlement architecture, server.url, allowNavigation, Capacitor versions, Android workflow, build-number logic, publishing configuration, Safari-launch fix, permissions, Google Maps, unrelated screens, branding — all untouched.
- No Codemagic provisioning profile is deleted.
- No Codemagic build is started.

## Verification

- Re-read `codemagic.yaml` after the edit and confirm: the new ios_signing block is saved exactly as specified, the use-profiles step is byte-identical, and no other line in the file changed.
