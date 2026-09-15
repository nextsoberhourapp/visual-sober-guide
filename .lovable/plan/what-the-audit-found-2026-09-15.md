Fix: cancelled Apple purchase must stay on Sober Hour Plus

## What the audit found

1. **Confirmed cause: the published site is stale.** The iOS app loads the live
  website, and that live Plus page is still the older paywall whose Continue is a  
   plain link to the You page, with no Apple purchase code at all. That fully  
   explains what the reviewer saw. Publishing the current app is the actual fix.
2. **The cancel branch in the current source is already safe.** When Apple reports
  a cancelled purchase the handler only clears the message — it never navigates.  
   It will still be made an explicit early `return` so nothing can ever fall  
   through into other behavior.
3. **A timing risk exists but has not been reproduced.** The screen asks Capacitor
  "am I native iOS?" during rendering, so on the very first paint the answer can  
   be "no" and the website Continue link could appear briefly. This will be  
   reported as unreproduced, not claimed as the cause — but it will be hardened so  
   the iOS app can never show or run that link.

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

The one thing I would adjust is this sentence:

“Publishing the current app is the actual fix.”

Make it:

“Publishing the current app is the primary confirmed fix, and the cancel branch/platform detection should also be hardened before resubmission.”

That wording is more accurate because the stale live paywall is proven, while the timing issue is still only a defensive risk.