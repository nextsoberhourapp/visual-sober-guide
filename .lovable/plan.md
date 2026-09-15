# Audit only — why Apple returns zero products for Build 5

No files changed. No build started.

## 1. Exact list sent to Apple

`src/lib/iap.ts` lines 7-9 define the only identifiers used:

```
com.mmlegacyholdings.nextsoberhour.monthly
com.mmlegacyholdings.nextsoberhour.yearly
```

The request (line 194) is `getProducts({ productIdentifiers: [...APPROVED_IDS] })` — those two constants, nothing else.

## 2. Character check

Both strings are plain lowercase ASCII, no leading/trailing spaces, no hidden characters, no environment prefix or suffix, no older identifier anywhere in the project. They are used both for the request and for matching what comes back.

## 3. API shape

Correct for @capgo/native-purchases 8.7.0: the declared signature is `getProducts({ productIdentifiers: string[]; productType?: PURCHASE_TYPE })`.

## 4. Product type filtering

No `productType` is passed. In 8.7.0 that option is documented as Android-only and ignored on Apple, so nothing is filtering out auto-renewable subscriptions.

## 5-7. Bundle identifier in the generated app

The app identifier comes from one place only: `capacitor.config.ts` → `appId: "com.mmlegacyholdings.nextsoberhour"`, applied when the build runs `npx cap add ios`. The iOS build steps afterwards only set version and build number and permission texts (PlistBuddy); nothing rewrites the identifier before the archive. The signing block also names the same identifier.

## 8. Signing identity

The workflow pins signing to `bundle_identifier: com.mmlegacyholdings.nextsoberhour` with `distribution_type: app_store`, and the profile in use is the explicit "Next_Sober_Hour_App_Store" profile — not a wildcard.

## 9. In-App Purchase capability

This is the one item that cannot be confirmed from the project, and it is the strongest remaining candidate. The Capacitor iOS project is generated fresh on every build and ships with no entitlements file, and the workflow never adds the In-App Purchase capability to the generated app target. Apple attaches In-App Purchase to the App ID and the provisioning profile rather than to a code entitlement, so a build can still archive and upload while carrying a profile that was created before the capability was switched on. If Build 5 was signed with a profile generated before In-App Purchase was enabled on the App ID, Apple's sandbox returns exactly what you are seeing: an empty product list, no error.

## 10-11. Local StoreKit testing

None. There is no `.storekit` file anywhere in the project, no test configuration is selected, and no mock or development product catalogue exists in the code. The request goes to Apple's real sandbox.

## 12. Same App Store Connect app

Yes. The upload targets the app identified by `APP_STORE_APPLE_ID` through the "Codemagic NSH 4" integration, and the binary carries the same identifier the two subscriptions belong to.

## 13. Against Apple's TN3186 checklist

Verified on the code/build side: identifiers, request shape, no filtering, app identifier, explicit signing, real sandbox, correct app record. Already verified by you in App Store Connect: agreements, banking, tax, capability on the App ID, product setup, pricing, localisation, availability, submission attachment.

**Unverified / inconsistent for Build 5:** whether the provisioning profile used to sign Build 5 was issued *after* In-App Purchase was enabled on the App ID. That is the only condition on Apple's list that Build 5 itself could still fail, and it is invisible from inside the project.

## Suggested next step (not done)

Regenerate the "Next_Sober_Hour_App_Store" provisioning profile now, so it is reissued with the current App ID capabilities, and produce one new build with it. If Apple still returns zero products with a freshly issued profile, the developer-side checklist is exhausted and the issue belongs with Apple's App Store Commerce support.
