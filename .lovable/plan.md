# Android billing build: add safety checks

Everything already in place stays as it is. This adds one missing safety check to the Android release build. Apple/iOS stays unchanged.

## Already covered (no change)

- **Version code:** you confirmed in App bundle explorer that 2 is the highest version code. The build uses **3 / 1.0.2**.
- **Billing permission:** after building, the build reads the final merged release manifest. If BILLING is already there, it prints "already present" and changes nothing. If it's missing, it adds the permission once and rebuilds.
- **Billing library:** the build checks the release dependency list and fails if the library is missing.
- **Output:** a signed `app-release.aab`. It is never uploaded to Google Play automatically. There are no product IDs and no connected buttons.

## New: target SDK check (Android workflow only)

Add a "Verify target SDK" step right after the Android project sync:
- Read `targetSdkVersion` from `android/variables.gradle`.
- If it's **36 or higher**, print the value and continue. Nothing is changed.
- If it's **below 36**, stop the build with a clear message so you hear about it before anything else happens. The step never edits the value.

The standard Capacitor 8.5.0 setup targets 36, so this check should pass.

## Report after your Codemagic run

- Highest version code verified: 2 (you confirmed it in Play Console)
- New version: 3 / 1.0.2
- targetSdkVersion: from the new step (expected 36)
- BILLING already present, or added: from the "Ensure BILLING in merged manifest" step
- Billing library present: from the "Verify Google Play Billing is included" step
- Signed AAB: from Artifacts, `android/app/build/outputs/bundle/release/app-release.aab`
- Apple/iOS: unchanged
