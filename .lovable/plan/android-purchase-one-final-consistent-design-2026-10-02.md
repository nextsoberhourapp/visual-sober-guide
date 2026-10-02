# Android purchase: one final, consistent design

Note: the publish you approved earlier was already requested at 20:37 UTC, so this design (and the Profile "Plus" display) is already on the live site. This plan only records the final design. It triggers no new changes, build, publish or Play Console work.

## 1. Billing add-on, and what "Purchase is not purchased" means
- The add-on is `@capgo/native-purchases`, version **8.7.0** (pinned and installed).
- In its Android source, that exact message is sent in two places:
  1. When Google's purchase result is anything other than OK. That includes the person closing the sheet without buying, but also Play errors, "already owned", network failures and so on. The add-on doesn't pass Google's reason on.
  2. When a returned purchase is neither PURCHASED nor PENDING.
- The message does not by itself prove a cancel. That's why the design checks with Google and the server before deciding.

## 2. The single design (in `purchaseAndroid()`)

**A. The native call returns a purchase:** same as before. Pending → pending. Purchased → server verifies and acknowledges → Plus unlocks.

**B. The native call rejects with "Purchase is not purchased":** check Google Play purchases and verify them with the server, once.
- active → success, only after server verification
- pending → pending
- none → not completed
- unknown → unconfirmed, using the neutral message: "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases."
- UNKNOWN must never fall through to "not completed."

**C. The native call rejects with "pending" or "cancel":** same as before.

**D. The native call never answers (hung callback):** from the moment the sheet opens, check Google Play purchases every 8 seconds on a timer. No app-return signal is used.
- ACTIVE (server-confirmed) → success.
- PENDING → pending message.
- NONE → keep checking. The sheet may still be open, so this is never treated as a cancel.
- UNKNOWN → keep checking safely.
- At **90 seconds** with nothing confirmed → the spinner stops with the neutral message above. This is only a way out for the screen and is never treated as a cancel.

**E. The old 3-minute limit:** replaced by the 90-second escape.

## 3. Recovering a purchase completed later
- **Restore Purchases** (unchanged) reads Google Play purchases and asks the server about each one. Plus unlocks only if the server confirms.
- **Opening the Plus or Profile screen** runs the same server-verified check.
- If the stuck native call finally answers after the spinner has cleared, its result is ignored safely. One of the two paths above picks up the purchase.

## Not changed
Monthly and yearly flows, product ID, base plans, free-trial offer choice, offer tokens, server verification, acknowledgement, Restore Purchases, iPhone billing, website billing, prices, the Plus screen file, and every other feature.

## Files and functions (already implemented, type check passed)
`src/lib/iap-android.ts` only:
- `probeAndroidEntitlement()` (new): returns active, pending, none or unknown. Returns active only when the server confirms.
- `waitForVerifiedEntitlement()`: an 8-second timer only, no visibility listener, and a 90-second "unconfirmed" result.
- `purchaseAndroid()`: race handling for verified, pending and unconfirmed, plus the "Purchase is not purchased" four-way check.
- New diagnostics: PLAY_RESULT_NOT_COMPLETED and PLAY_RESULT_UNCONFIRMED.
