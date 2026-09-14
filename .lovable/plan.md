# Fix Apple Build 4 rejection: camera crash + real Plus subscriptions

Two separate fixes. Nothing else in the app changes.

## Issue 1 — Take Photo crash

Root cause: the photo button uses the system photo picker, and choosing "Take Photo"
opens the camera. iOS shuts down any app whose Info.plist has no camera purpose string,
and ours has none.

Fix (iOS build settings only, in `codemagic.yaml`):
add `NSCameraUsageDescription` next to the existing location strings, with the text:

"Next Sober Hour uses your camera only when you choose to take a photo for your sober
reflection, activity, or personal progress."

No photo-library or microphone key: the app never saves to the library or records audio.
No app code changes. Android untouched.

## Issue 2 — Sober Hour Plus "Continue" does nothing

Root cause: Continue is just a link to the You page. There is no purchase code of any
kind in the app.

Build a real Apple subscription flow:

- Add an in-app purchase plugin to the iOS app so Apple's StoreKit is available.
- Product IDs used exactly as given:
  - Monthly: `com.mmlegacyholdings.nextsoberhour.monthly`
  - Yearly: `com.mmlegacyholdings.nextsoberhour.yearly`
- On the Plus screen, load both products from Apple when the screen opens. Prices stay
  displayed exactly as they are today; the paywall layout, trial wording and hierarchy
  do not change.
- Continue now buys the selected plan:
  - Apple's confirmation sheet appears.
  - Success: transaction verified and finished, Plus unlocked on the device, a short
    confirmation shown.
  - Cancelled: stay on the Plus screen, no message beyond returning to the buttons.
  - Pending (Ask to Buy / parental approval): stay on the screen with "Waiting for
    approval from Apple."
  - Error or product unavailable: stay on the screen with a plain error message.
  - Never navigates to the You page because of a purchase outcome.
- Add a "Restore purchases" button under Continue, required for auto-renewing
  subscriptions. It re-checks Apple and unlocks Plus if an active subscription exists.
- On web and Android the screen keeps today's behaviour exactly — the purchase path only
  runs on native iOS, guarded the same way the existing share/location code is.

## Founding Supporter (Stripe)

The $10 Stripe button is hidden when the app runs on native iOS, to avoid a separate
rejection for outside payment. It stays visible on web and Android.

## Technical notes

- Install a Capacitor StoreKit plugin; add nothing to the Android workflow.
- New `src/lib/iap.ts` alongside `src/lib/native.ts`: `isNativeIOS()` guard, product
  load, `purchase(productId)`, `restore()`, all dynamic-imported so web/SSR is unaffected.
- `src/routes/plus.tsx`: product IDs on each plan, Continue becomes a purchase handler
  with the five outcome branches, Restore button added. Prices, copy, terms text, hero
  and layout unchanged.
- Plus entitlement stored locally (same pattern as existing profile storage) — no
  accounts, no backend.
- `src/routes/profile.tsx` (and `founding-supporter` entry): Stripe supporter button
  hidden behind the native-iOS guard.
- `codemagic.yaml`: one added PlistBuddy Add/Set pair for `NSCameraUsageDescription`
  inside the existing "Set iOS permissions and version" step. Signing, build numbering,
  archive/export, publishing, location keys and the Android workflow are untouched.
- No Codemagic build is started.

## You will need in App Store Connect

Both product IDs must exist, be in the same subscription group, and be in
"Ready to Submit" state, otherwise Apple returns "product unavailable" at purchase time.
