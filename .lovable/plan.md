# Release 3: Plus page truthful wording + website Continue fix

Git HEAD recorded: c69bc76. Branch fix/android-location-permission-launch3 untouched. Purchase, restore, entitlement and billing code unchanged.

## 1. Features (only what Plus unlocks today)

| Where | Before | After |
|---|---|---|
| Photo row under "What you get" | Unlimited AI / Personal picks / Saved plans | Removed (one row below replaces it) |
| Feature list | Voice support, any hour / Activities picked for you / Unlimited blueprints | Save and reuse your plans |
| New line under the list | (none) | Crisis help and every core tool stay free. Plus adds saved plans on top. |
| Meta description | Voice support any hour, picks made for you, and plans you can keep — for the next hour and the one after. | Save and reuse your plans. Crisis help and core tools stay free. |
| og:description | More hours worth staying sober for. 7 days free. | Save and reuse your plans. Crisis help and core tools stay free. |
| Page title, og:title, hero line | unchanged | unchanged |

The feature row reads its wording from the existing Plus feature list, so it can never claim more than Plus unlocks. No "Coming soon".

## 2. Website prices and trial

| Where | Before | After |
|---|---|---|
| Yearly price | $49/year | $48.99/year |
| Yearly terms (website) | 7 days free, then $49/year. Auto-renews until canceled. | $48.99/year. Auto-renews until canceled. Eligible new subscribers may get 7 days free. Google Play shows your actual offer at checkout. |
| Monthly terms (website) | $7.99/month. Auto-renews until canceled. | $7.99/month, no free trial. Auto-renews until canceled. Google Play shows your actual offer at checkout. |
| "save 48%" badge | save 48% | unchanged — 12 × $7.99 = $95.88; $48.99 is 48.9% less, so "48%" stays true (rounded down) |

How each version appears:

| Where | Yearly line | Monthly line |
|---|---|---|
| Website | $48.99/year. Auto-renews until canceled. Eligible new subscribers may get 7 days free. Google Play shows your actual offer at checkout. | $7.99/month, no free trial. Auto-renews until canceled. Google Play shows your actual offer at checkout. |
| Android app, store price loaded | [Play price]/year. Auto-renews until canceled. (unchanged) | [Play price]/month. Auto-renews until canceled. (unchanged) |
| Android app, before price loads (fallback) | $48.99/year. Auto-renews until canceled. Eligible new subscribers may get 7 days free. The store shows your actual offer at checkout. | $7.99/month, no free trial. Auto-renews until canceled. The store shows your actual offer at checkout. |
| iOS app, Apple reports intro offer | 7 days free, then [Apple price]/year. Auto-renews until canceled. (unchanged) | — |
| iOS app, no intro offer | [Apple price]/year. Auto-renews until canceled. (unchanged) | [Apple price]/month. Auto-renews until canceled. (unchanged) |
| iOS app, before price loads (fallback) | same as Android fallback (store-neutral) | same as Android fallback |

Each plan keeps two fallback texts: a website one (names Google Play) and an app one (store-neutral). planTerms picks the website text only when not native; the native, store-loaded and Apple-intro-offer branches are unchanged.

## 3. Website Continue loop (website only)

| Before | After |
|---|---|
| Continue button → /profile | Text: "Sober Hour Plus is available in the Next Sober Hour Android app" + button "Get it on Google Play" (opens the Play listing in a new tab) |
| "…By continuing you agree to the Terms of use." | Plan terms, then a separate "Terms of use" link (no "By continuing" on website) |

Android and iOS apps: Continue, Restore, and "By continuing you agree to the Terms of use." stay exactly as now.

## 4. Play Store link

- Link check: https://play.google.com/store/apps/details?id=com.mmlegacyholdings.nextsoberhour returns 200, page title "Next Sober Hour - Apps on Google Play". Verified.
- Move the constant into new `src/lib/store-links.ts`; PlusGate.tsx imports and re-exports it (so other imports keep working); plus.tsx imports from store-links. plus.tsx never contains "PlusGate". always-free test untouched.

## 5. Tests (new `src/__tests__/plus-truthful.test.ts`)

- No "Unlimited AI", "Personal picks", "Voice support", "picked for you", "Unlimited blueprints" in plus.tsx.
- Shows "Save and reuse your plans".
- Website and app fallback texts: no unconditional trial ("7 days free" only after "Eligible new subscribers may get"); monthly says no free trial.
- App fallback texts never contain "Google Play"; website texts do.
- The Apple-only line `7 days free, then ${billed}` behind `sp.hasIntroOffer` is still present and unchanged (allowed by the test).
- Shows $48.99 and $7.99; no "$49/".
- Website branch has no `to="/profile"` and uses PLAY_STORE_URL from store-links.
- Native Continue and Restore buttons still present and still call onContinue / onRestore.
- plus.tsx has no "PlusGate".
- Full suite + type check; screenshots of /plus phone and website, Light and Dark.

## Files that would change
- `src/routes/plus.tsx`
- `src/components/PlusGate.tsx` (import constant only)
- `src/lib/store-links.ts` (new)
- `src/__tests__/plus-truthful.test.ts` (new)

## Self-check
- Weakest assumption: that $48.99 and the eligible-only 7-day yearly trial match Google Play Console today. I can't see the Console. Medium.
- The fallback terms text also shows inside the apps for a moment before store prices load; it is now truthful there too. High.
- Removing the photo row leaves "What you get" with one row. Looks sparse but honest. High.
- Overall confidence: High for wording and website fix, Medium for prices matching Play.

Preview only. No publish, merge, or Android build.
