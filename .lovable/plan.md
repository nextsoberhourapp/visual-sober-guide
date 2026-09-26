# Android Google Play Billing: verification report (no new changes)

Everything this request needs was already saved in the last step. This plan adds no new edits. Apple/iOS stays unchanged.

## Answers

1. **Is BILLING in the current Android build?**
   - The build Play has now (version code 2) can't be inspected from here: there is no Android folder or build file to read. The add-on that supplies billing was added after that build was made, so it very likely **does not** have billing. That matches Play asking for a new APK.
   - The **next** build will have it. The build steps now write `com.android.vending.BILLING` into the manifest, and a check step stops the build if the final manifest doesn't contain it.
2. **Is `@capgo/native-purchases` synced for Android?** Yes. It's installed at 8.7.0 and includes Google Play Billing Library 8.3.0. Every Codemagic run adds it to the Android project fresh (`npx cap sync android`). The new check step also fails the build if the billing library is missing.
3. **Is a new AAB needed?** Yes.
4. **New version:** versionCode **3**, versionName **1.0.2**. This is already set in the Android build settings.
5. **Internal Testing:** the build workflow has no Google Play publishing step, so nothing goes to Production automatically. You upload the file by hand under Testing → Internal testing. I can't start Codemagic, so the AAB exists once you run **Next Sober Hour - Android Release (.aab)**.
6. **Apple/iOS:** unchanged. The iPhone build, Apple subscriptions, signing, app code, design, pricing, and the Founding Supporter link were not touched.

## Next

After you upload the build and create the subscription, send me the Product ID, Base Plan ID, and Offer ID (if you use one). Then I'll write a separate plan to connect the Android purchase flow.
