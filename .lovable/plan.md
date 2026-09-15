# Fix: cancelled Apple purchase must stay on Sober Hour Plus

## What the audit found

Two separate things, both in the Plus screen (`src/routes/plus.tsx`):

1. **The cancel branch itself is already safe.** When Apple reports a cancelled
   purchase, the handler only clears the message — it never navigates. No fix is
   strictly needed there, but the branch will be made an explicit early `return`
   so nothing added later can fall through into other behavior.

2. **The real redirect risk: the web-only Continue link can appear on iPhone/iPad.**
   The screen decides which Continue control to show by asking Capacitor
   "am I native iOS?" *during rendering*. On first paint (server-rendered HTML and
   the first client render before Capacitor's bridge is ready) that answer can be
   "no", so the page briefly renders the plain website Continue, which is a link to
   `/profile`. A tap in that window — including the moment right after the Apple
   sheet closes on cancel — navigates to the You page. This matches exactly what
   the reviewer saw.

A third, separate fact: the published website the iOS app loads is still the older
paywall that had no Apple purchase code at all. Publishing the current app is part
of this fix.

## The fix

### 1. Deterministic platform handling on Plus
- Resolve "is this the native iOS app?" once, after the page is live, and hold it
  in state (start as "unknown").
- While it is unknown, show a single disabled Continue button — never the
  `/profile` link. The link renders only after the app has confirmed it is the
  normal website or Android.
- Result: the native iOS app can never display or run Continue → `/profile`.

### 2. Explicit cancelled branch
Cancelled becomes its own terminal branch that clears any message and returns
immediately — no navigation, no unlock, no entitlement refresh, no success text.

### 3. Everything else preserved
Success (verified Apple entitlement), pending ("Waiting for approval from Apple."),
errors, Restore purchases, product loading, localized Apple prices, plan cards,
pricing, product IDs, design, Android and normal web behavior: unchanged.

## Publish and verify
- Publish the current app so `www.nextsoberhourapp.com` serves the StoreKit paywall.
- Then fetch the live `/plus` page and its JavaScript bundle and confirm: the Apple
  purchase code is present, "Waiting for approval from Apple." is present, Restore
  purchases is present, and the old display-only paywall is gone.

## Technical notes
- File changed: `src/routes/plus.tsx` only.
- Replace the render-time `const native = isNativeIOS()` with
  `const [native, setNative] = useState<boolean | null>(null)` set in a
  `useEffect` (avoids the SSR/hydration window); the product-loading effect keys
  off `native === true`.
- CTA block: `native === true` → purchase button + Restore; `native === false` →
  existing `LinkButton to="/profile"`; `native === null` → disabled
  `ActionButton` placeholder.
- Purchase handler: `if (result.status === "cancelled") { setNotice(null); return; }`
  placed before the pending/error handling.
- No changes to `src/lib/iap.ts`, `src/lib/native.ts`, `capacitor.config.ts`,
  `codemagic.yaml`, Android, signing, or App Store Connect config.
- No Codemagic build will be started.

## What you get afterwards
The full 16-point report plus a short App Review Notes message explaining the fix
and how Apple can retest cancellation.
