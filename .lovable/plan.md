# Fix Apple Build 4 rejection: camera crash + real Apple subscriptions

Two fixes only. Prices, branding, Android, signing and build settings stay as they are.

## Issue 1 — "Take Photo" crash

The photo button opens Apple's picker; choosing "Take Photo" starts the camera, and iOS
shuts down any app without a camera purpose string. Ours has none.

- `codemagic.yaml`: add `NSCameraUsageDescription` using the same Add/Set pattern as the
  location keys, with the text:
  "Next Sober Hour uses your camera only when you choose to take a photo for your sober
  reflection, activity, or personal progress."
- No photo-library or microphone keys — the app never reads the library or records audio.
- `src/components/visual.tsx`: the photo handler gets error handling so a denied or
  failed camera leaves the user in the app with a short "Couldn't use that photo" message
  instead of an unhandled failure. Android and web behaviour unchanged.

## Issue 2 — "Continue" does nothing on Sober Hour Plus

Today Continue is just a link to the You page; there is no purchase code in the app.

Plugin: `@capgo/native-purchases` 8.7.0 — requires Capacitor core 8 or newer, and this
project runs Capacitor 8.5, so it is compatible.

New `src/lib/iap.ts` (all dynamic-imported, native-iOS guard like `src/lib/native.ts`):
- billing-support check, product load for
  `com.mmlegacyholdings.nextsoberhour.monthly` and
  `com.mmlegacyholdings.nextsoberhour.yearly`
- purchase, entitlement check, restore, transaction-update listener (registered once)

`src/routes/plus.tsx`:
- On open (native iOS only) loads both products and shows Apple's own localized prices.
  A product that fails to load shows a plain message and its plan can't be bought; the
  screen never navigates away. Web and Android keep today's static prices and behaviour.
- Trial wording: yearly keeps "7 days free" only when Apple reports that offer; monthly
  never claims a trial.
- Continue buys the selected plan and Apple's sheet appears:
  - success: verified transaction, product ID checked against the two approved IDs,
    transaction finished, Plus unlocked, short confirmation, stays on the screen
  - cancelled: stays on the Plus screen, nothing unlocked
  - pending: stays, shows "Waiting for approval from Apple."
  - error / unavailable: stays, shows a plain error
  - never routes to the You page as a purchase outcome
- "Restore purchases" button under Continue (native iOS only), user-initiated only. Finds
  an active subscription → unlocks Plus; otherwise a simple "No active subscription found."
- Plus access is decided by current Apple subscription state, refreshed on launch/resume
  and when entering a paid feature, without any interactive prompt. A cached value is
  only used to avoid flicker and never overrides Apple.

## Founding Supporter (Stripe)

`src/routes/profile.tsx` hides the Founding Supporter entry on native iOS, and
`src/routes/founding-supporter.tsx` hides the $10 Stripe button there. Web and Android
unchanged.

## Not touched

Bundle ID, product IDs, App Store prices, subscription group, the Safari fix,
`server.url`, `server.allowNavigation`, location keys, Android workflow, signing,
build numbering, archive/export, publishing. No Codemagic build is started.

## What you need in App Store Connect

Both product IDs must exist in one subscription group, with localization, review info and
storefront availability complete, and be attached to this version's submission if they
have not been approved before. Paid-apps agreement, banking and tax must be active, or
Apple returns "product unavailable" at purchase time.
