Apple Build 4 fix: camera crash + real Apple subscriptions

Two Apple-reported failures. Nothing else in the app changes.

## Verified before planning

- Photo API: the photo button in `src/components/visual.tsx` is a plain
`<input type="file" accept="image/*">`. Choosing "Take Photo" in Apple's sheet opens the
camera, so only `NSCameraUsageDescription` is required. The app never reads the photo
library through code and never writes to it, and records no audio — no photo-library or
microphone keys.
- `codemagic.yaml` "Set iOS permissions and version" currently adds only the two location
keys; no camera key exists.
- `src/routes/plus.tsx` Continue is a link to `/profile` — no purchase code anywhere.
- Purchase plugin: `@capgo/native-purchases` 8.7.0, peer `@capacitor/core >= 8.0.0`
(project is on Capacitor 8.5). Its iOS sources import StoreKit and use StoreKit 2
(`Transaction.currentEntitlements`, `Transaction.updates`, `AppStore.sync()`). API covers
`isBillingSupported`, `getProducts`, `purchaseProduct`, `getPurchases`,
`restorePurchases`, `acknowledgePurchase`, and `transactionUpdated` /
`transactionVerificationFailed` listeners, with localized `priceString`.

## Issue 1 — Take Photo crash

`codemagic.yaml`, inside the existing permissions step, same Add/Set fallback as the
location keys plus a `Print` line for the build log:

"Next Sober Hour uses your camera only when you choose to take a photo for your sober
reflection, activity, or personal progress."

`src/components/visual.tsx` photo handler:

- cancel (no file chosen) stays silent as today
- read/convert failure or an unavailable picker is caught, the busy state clears, the user
stays on the screen and sees "Couldn't use that photo."
- no navigation, no crash. Web and Android behaviour unchanged.

## Issue 2 — Real StoreKit subscriptions

Install `@capgo/native-purchases@8.7.0` with the project's package manager; the native iOS
project picks it up through the existing `npx cap sync ios` step. Android workflow untouched.

New `src/lib/iap.ts` — native-iOS guard and dynamic import, mirroring `src/lib/native.ts`:

- `isBillingSupported`, `loadProducts` for
`com.mmlegacyholdings.nextsoberhour.monthly` and
`com.mmlegacyholdings.nextsoberhour.yearly`, matched back by product identifier
- `purchase(productId)`, silent `checkEntitlement()` via `getPurchases`, `restore()` via
`restorePurchases` then a fresh entitlement read
- one-time `transactionUpdated` listener registration (guarded module-level flag, no
duplicates), acknowledging transactions per the plugin's flow; unverified transactions
(`transactionVerificationFailed`) never grant access

`src/routes/plus.tsx` (native iOS only; web and Android keep today's screen exactly):

- On open: billing check, then load both products. Prices shown come from Apple's localized
`priceString`, not the hard-coded strings. A product that fails to load is not purchasable
and shows a short message; the screen never navigates away.
- Trial copy: monthly shows no trial claim; the yearly "7 days free" line renders only when
Apple reports an introductory offer on that product.
- Layout and hierarchy unchanged — billed amount stays the most prominent pricing text,
trial text stays subordinate.
- Continue purchases the selected product and Apple's sheet appears:
  - success: verified transaction whose product ID is one of the two approved IDs,
  entitlement re-read from Apple, transaction acknowledged, Plus unlocked, short
  confirmation, user stays on the screen
  - cancelled: stays on Plus, nothing unlocked, no error shown
  - pending/deferred: stays on Plus, shows "Waiting for approval from Apple."
  - error or unavailable: stays on Plus, plain error, nothing unlocked
  - never navigates to You/Settings as any purchase outcome
- "Restore purchases" button under Continue, user-initiated only. Active subscription found
→ Plus unlocked; none → "No active subscription found."; failure → plain retry message.
- Entitlement: Apple's current state decides Plus. Silent, non-interactive checks run on
launch/resume, when Plus opens, and after a purchase. A cached value only prevents UI
flicker and never overrides Apple; expired, refunded or revoked means no Plus.

## Founding Supporter (Stripe)

Hidden on native iOS only — the entry button on `src/routes/profile.tsx` and the $10 CTA on
`src/routes/founding-supporter.tsx`. Web and Android unchanged; the website campaign itself
is untouched.

## Not touched

Bundle ID, product IDs, App Store prices, subscription group, the Safari fix, `server.url`,
`server.allowNavigation`, location keys, Android workflow and purchases, branding, unrelated
screens and navigation, Codemagic signing, build numbering, archive/export, publishing.
No Codemagic build is started.

## Testing note

I can verify the web/Android paths and that the iOS code paths compile, but I cannot run a
real device or Sandbox purchase from here. Camera and purchase behaviour on an iPad still
need your TestFlight/Sandbox pass before resubmission, and I will not claim device testing.

## App Store Connect before resubmission

Both subscriptions must exist in one subscription group with localization, pricing,  
storefront availability and review information complete, and the yearly introductory offer  
must match what the app shows. Since these are your first auto-renewable subscriptions,  
submit the new build, both subscriptions and the group together in one App Review  
submission. Paid Apps Agreement, banking and tax must be active.

# Apple Build 4 fix: camera crash + real Apple subscriptions

Two Apple-reported failures. Nothing else in the app changes.

## Verified before planning

- Photo API: the photo button in `src/components/visual.tsx` is a plain

  `<input type="file" accept="image/*">`. Choosing "Take Photo" in Apple's sheet opens the

  camera, so only `NSCameraUsageDescription` is required. The app never reads the photo

  library through code and never writes to it, and records no audio — no photo-library or

  microphone keys.

- `codemagic.yaml` "Set iOS permissions and version" currently adds only the two location

  keys; no camera key exists.

- `src/routes/plus.tsx` Continue is a link to `/profile` — no purchase code anywhere.

- Purchase plugin: `@capgo/native-purchases` 8.7.0, peer `@capacitor/core >= 8.0.0`

  (project is on Capacitor 8.5). Its iOS sources import StoreKit and use StoreKit 2

  `Transaction.currentEntitlements`, `Transaction.updates`, `AppStore.sync()`). API covers

  `isBillingSupported`, `getProducts`, `purchaseProduct`, `getPurchases`,

  `restorePurchases`, `acknowledgePurchase`, and `transactionUpdated` /

  `transactionVerificationFailed` listeners, with localized `priceString`.

## Issue 1 — Take Photo crash

`codemagic.yaml`, inside the existing permissions step, same Add/Set fallback as the

location keys plus a `Print` line for the build log:

"Next Sober Hour uses your camera only when you choose to take a photo for your sober

reflection, activity, or personal progress."

`src/components/visual.tsx` photo handler:

- cancel (no file chosen) stays silent as today

- read/convert failure or an unavailable picker is caught, the busy state clears, the user

  stays on the screen and sees "Couldn't use that photo."

- no navigation, no crash. Web and Android behaviour unchanged.

## Issue 2 — Real StoreKit subscriptions

Install `@capgo/native-purchases@8.7.0` with the project's package manager; the native iOS

project picks it up through the existing `npx cap sync ios` step. Android workflow untouched.

New `src/lib/iap.ts` — native-iOS guard and dynamic import, mirroring `src/lib/native.ts`:

- `isBillingSupported`, `loadProducts` for

  `com.mmlegacyholdings.nextsoberhour.monthly` and

  `com.mmlegacyholdings.nextsoberhour.yearly`, matched back by product identifier

- `purchase(productId)`, silent `checkEntitlement()` via `getPurchases`, `restore()` via

  `restorePurchases` then a fresh entitlement read

- one-time `transactionUpdated` listener registration (guarded module-level flag, no

  duplicates), acknowledging transactions per the plugin's flow; unverified transactions

  `transactionVerificationFailed`) never grant access

`src/routes/plus.tsx` (native iOS only; web and Android keep today's screen exactly):

- On open: billing check, then load both products. Prices shown come from Apple's localized

  `priceString`, not the hard-coded strings. A product that fails to load is not purchasable

  and shows a short message; the screen never navigates away.

- Trial copy: monthly shows no trial claim; the yearly "7 days free" line renders only when

  Apple reports an introductory offer on that product.

- Layout and hierarchy unchanged — billed amount stays the most prominent pricing text,

  trial text stays subordinate.

- Continue purchases the selected product and Apple's sheet appears:

  - success: verified transaction whose product ID is one of the two approved IDs,

    entitlement re-read from Apple, transaction acknowledged, Plus unlocked, short

    confirmation, user stays on the screen

  - cancelled: stays on Plus, nothing unlocked, no error shown

  - pending/deferred: stays on Plus, shows "Waiting for approval from Apple."

  - error or unavailable: stays on Plus, plain error, nothing unlocked

  - never navigates to You/Settings as any purchase outcome

- "Restore purchases" button under Continue, user-initiated only. Active subscription found

  → Plus unlocked; none → "No active subscription found."; failure → plain retry message.

- Entitlement: Apple's current state decides Plus. Silent, non-interactive checks run on

  launch/resume, when Plus opens, and after a purchase. A cached value only prevents UI

  flicker and never overrides Apple; expired, refunded or revoked means no Plus.

## Founding Supporter (Stripe)

Hidden on native iOS only — the entry button on `src/routes/profile.tsx` and the $10 CTA on

`src/routes/founding-supporter.tsx`. Web and Android unchanged; the website campaign itself

is untouched.

## Not touched

Bundle ID, product IDs, App Store prices, subscription group, the Safari fix, `server.url`,

`server.allowNavigation`, location keys, Android workflow and purchases, branding, unrelated

screens and navigation, Codemagic signing, build numbering, archive/export, publishing.

No Codemagic build is started.

## Testing note

I can verify the web/Android paths and that the iOS code paths compile, but I cannot run a

real device or Sandbox purchase from here. Camera and purchase behaviour on an iPad still

need your TestFlight/Sandbox pass before resubmission, and I will not claim device testing.

## App Store Connect before resubmission

Both subscriptions must exist in one subscription group with localization, pricing,

storefront availability and review information complete, and the yearly introductory offer

must match what the app shows. Since these are your first auto-renewable subscriptions,

submit the new build, both subscriptions and the group together in one App Review

submission. Paid Apps Agreement, banking and tax must be active.

&nbsp;