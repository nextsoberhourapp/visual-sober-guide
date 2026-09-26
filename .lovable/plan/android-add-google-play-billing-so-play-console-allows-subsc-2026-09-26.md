# Android: add Google Play Billing so Play Console allows subscriptions

Android build settings only. Apple/iOS, app screens, prices, buttons and features stay the same. No product IDs are made up, and the purchase buttons are not connected yet.

## What I found (checked)

- The purchase add-on the app already uses (`@capgo/native-purchases` 8.7.0) brings in **Google Play Billing Library 8.3.0**, a current version. That library adds the required `com.android.vending.BILLING` permission automatically.
- The Android build process already bundles this add-on, so any Android build made from the current code includes billing.
- Play Console shows "upload a new APK" because the build it has now (version code 2) was made **before** that add-on was added. A new upload fixes this.

## Changes (Android build workflow only)

1. Raise the Android version from **code 2 / 1.0.1** to **code 3 / 1.0.2**, because Play rejects a repeat version code.
2. Add a step that writes `<uses-permission android:name="com.android.vending.BILLING" />` directly into the Android manifest, so the permission is there even without the automatic merge.
3. Add a check step that fails the build unless (a) the billing library is on the build's dependency list and (b) the BILLING permission is in the final manifest. If the build finishes, billing support is confirmed in writing in the build log.
4. Don't change the Google Play publishing step. There isn't one now and none will be added. You upload the file yourself.

## What you do

1. In Codemagic, start **Next Sober Hour - Android Release (.aab)** on `main`. I can't start Codemagic builds from here.
2. Download `app-release.aab` from Artifacts.
3. In Play Console, go to **Testing → Internal testing → Create new release** and upload it. Don't upload it to Production.
4. After it processes, go to **Monetize with Play → Products → Subscriptions**. The Create subscription button should now be available.
5. Send me the Product ID and Base plan ID so I can connect the buttons.

## Technical details

- `codemagic.yaml`, `android-release` workflow only: `ANDROID_VERSION_CODE: "3"`, `ANDROID_VERSION_NAME: "1.0.2"`. Add a manifest-injection step after `cap sync android` (idempotent `grep`/`sed` on `android/app/src/main/AndroidManifest.xml`). After `bundleRelease`, add a verify step: `./gradlew :app:dependencies --configuration releaseRuntimeClasspath | grep com.android.billingclient:billing`, plus a grep for BILLING in `app/build/intermediates/merged_manifests/release/**/AndroidManifest.xml`.
- The ios-release workflow and all source files stay unchanged.
