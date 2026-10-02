# Android purchase: one final, consistent design

Audit and proposal only. Nothing new will be changed, built or published until you approve.

## Important: most of this design is already in the editor
The plan you approved earlier in this chat was implemented in the editor (not published). It already follows the rules in your message. It does **not** use visibilitychange, wentHidden, "after the user returns", or a timing-based "returned_no_purchase". The older answers you quoted came from an earlier draft that was replaced. Below is the single design exactly as it stands, plus one optional addition (section 4).

## 1. Billing add-on, and what "Purchase is not purchased" means
- The add-on is `@capgo/native-purchases`, version **8.7.0** (pinned and installed).
- In its Android source, that exact message is sent in two places:
  1. When Google's purchase result is anything other than OK. That includes the person closing the sheet without buying, but also Play errors, "already owned", network failures and so on. The add-on doesn't pass Google's reason on.
  2. When a returned purchase is neither PURCHASED nor PENDING.
- **Honest answer:** the message does not by itself prove a cancel. It proves Google did not return a completed purchase. That's why the design checks with Google and the server before deciding.

## 2. The single design (in `purchaseAndroid()`)

**A. The native call returns a purchase:** same as today. Pending → pending. Purchased → server verifies and acknowledges → Plus unlocks.

**B. The native call rejects with "Purchase is not purchased":** check Google Play purchases and verify them with the server, once.
- active → success, only after server verification
- pending → pending
- none → not completed; clear the spinner quietly
- unknown → UNCONFIRMED, using the neutral message: "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases."
- UNKNOWN must NEVER fall through to "not completed."

**C. The native call rejects with "pending" or "cancel":** same as today.

**D. The native call never answers (hung callback):** from the moment the sheet opens, check Google Play purchases every 8 seconds on a timer. No app-return signal is used.
- ACTIVE (server-confirmed) → success.
- PENDING → pending message.
- NONE → keep checking. The sheet may still be open, so this is never treated as a cancel.
- UNKNOWN → keep checking safely.
- At **90 seconds** with nothing confirmed → the spinner stops with the neutral message: "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases." This is only a way out for the screen and is never treated as a cancel.

**E. The old 3-minute limit:** already replaced by the 90-second escape. There is no 3-minute limit any more.

## 3. Recovering a purchase completed later (already works)
- **Restore Purchases** (unchanged) reads Google Play purchases and asks the server about each one. Plus unlocks only if the server confirms.
- **Opening the Plus or Profile screen** runs the same server-verified check.
- If the stuck native call finally answers after the spinner has cleared, its result is ignored safely. One of the two paths above picks up the purchase.

## 4. Optional addition (needs your yes or no)
Keep checking quietly after the spinner clears at 90 seconds, so a purchase finished later unlocks without tapping Restore:
- After 90 seconds, keep the same 8-second check running in the background for up to **3 minutes in total** from when the sheet opened, then stop.
- ACTIVE (server-confirmed) during that time → Plus unlocks on the Plus screen. NONE, PENDING or UNKNOWN → nothing changes on screen.
- This needs a small listener on the Plus screen (`src/routes/plus.tsx`), so the screen updates when the background check succeeds. No wording or design changes.
- If you say no, nothing more changes: the design in sections 2–3 is complete as it is.

## 5. Not changed
Monthly and yearly flows, product ID, base plans, free-trial offer choice, offer tokens, server verification, acknowledgement, Restore Purchases, iPhone billing, website billing, prices, and every other feature.

## 6. Files and functions

**Already changed (editor only, type check passed), `src/lib/iap-android.ts`:**
- `probeAndroidEntitlement()` (new): returns active, pending, none or unknown. Returns active only when the server confirms.
- `waitForVerifiedEntitlement()`: an 8-second timer only, no visibility listener, and a 90-second "unconfirmed" result.
- `purchaseAndroid()`: race handling for verified, pending and unconfirmed, plus the "Purchase is not purchased" four-way check.
- New diagnostics: PLAY_RESULT_NOT_COMPLETED and PLAY_RESULT_UNCONFIRMED.

**Only if you approve section 4:**
- `src/lib/iap-android.ts`: the background check continues to 3 minutes and reports an unlock.
- `src/routes/plus.tsx`: a listener that switches the screen to "You're on Plus" when that happens.

After any change, the only check run is the type check. No build, publish, deploy or package changes.
