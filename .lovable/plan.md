# Android billing build: match your exact rules

Most of this is already set up in the Android release workflow: version 3 / 1.0.2, a billing library check, a merged-manifest check, no Play publishing, and the `app-release.aab` artifact. One rule is different: right now the permission is added to the app's own manifest **before** the build, based on that file alone. It doesn't look at the final merged manifest. I'll change only that part.

## Changes (Android workflow in codemagic.yaml only)

1. **Remove** the "Add Google Play Billing permission" step that runs before the build.
2. **After** "Build release App Bundle", add "Ensure BILLING in merged manifest":
   - Read the final merged release manifest (`app/build/intermediates/merged_manifests/release/**/AndroidManifest.xml`).
   - If `com.android.vending.BILLING` is already there (the purchase add-on normally declares it), print "BILLING already present". Nothing is edited.
   - If it's missing, add `<uses-permission android:name="com.android.vending.BILLING" />` to `android/app/src/main/AndroidManifest.xml`, rebuild with `./gradlew bundleRelease`, and print "BILLING added".
3. **Tighten the final check** so it looks only at the merged release manifest. It also keeps the existing `releaseRuntimeClasspath` billing library check. The build fails if either one is missing.
4. The version stays 3 / 1.0.2. The artifact stays `android/app/build/outputs/bundle/release/app-release.aab`. There is still no Google Play publishing step.

Unchanged: the iOS workflow, iOS source, StoreKit, Apple product IDs, all app screens, pricing, buttons, and every other feature. No product IDs are added and no purchase buttons are connected.

## What I can't do from here

- **Confirm Play's highest version code:** I have no access to Play Console. Check **Test and release → App bundle explorer**. If anything shows 3 or higher, tell me and I'll set a higher number.
- **Create the AAB:** Codemagic has to be started by you. The build log will show whether BILLING was already present or had to be added, and that the billing library is included.
