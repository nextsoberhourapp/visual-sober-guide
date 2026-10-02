# Android purchase: stop the endless "Working…" without ever faking a cancel

Audit only. Nothing has been changed, built or published.

## 1. Plugin in use
`@capgo/native-purchases`, pinned at **8.7.0** in package.json. The installed copy is also 8.7.0.

## 2. Does "Purchase is not purchased" mean the user cancelled?
**No, not by itself.** The plugin's Android source sends that exact message in two places:
- In `onPurchasesUpdated`: for **any** Google result other than OK. That covers the user closing the sheet, but also "already owned", Play service errors, network errors, "unavailable", and so on. The plugin throws away Google's result code, so the web side can't tell these apart.
- In `handlePurchase`: when the purchase state is neither PURCHASED nor PENDING.

So the message means "Google did not hand back a completed purchase", not "the user cancelled". The plugin never uses the word "cancel", so today's cancel check (`/cancel/i`) never matches. The pending message ("Purchase is pending") is separate and reliable.

## 3. One final design

| Situation | What decides it | What the person sees |
|---|---|---|
| Successful purchase | Native call returns PURCHASED, then the **server confirms active**. Or a background check finds a purchase the server confirms is active. | Plus unlocks (same as today) |
| Pending purchase | Native "Purchase is pending", or purchaseState not PURCHASED, or the server says not active yet | The existing pending message, unchanged |
| "Purchase is not purchased" (closed sheet or Google error) | Run one `probeAndroidEntitlement()` check first. **active** → success (server-confirmed). **pending** → pending. **none** → not completed. **unknown** → neutral unconfirmed handling (see below). | none: spinner clears quietly and the person stays on the Plus screen. unknown: the neutral message. Never "cancelled". |
| Missed or hung native callback | Probe every 8s with no "app returned" signal. **active** → verified success. **pending** → pending. **none** → keep checking (no purchase found is not proof of cancellation). **unknown** → keep checking safely. After **90 seconds** with nothing decided → stop the spinner. | The neutral message: "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases." The 90 seconds is only a way out for the screen, never proof of cancellation. |
| Unknown (Google, server or network state can't be determined) | Never counts as cancelled or not completed, and is never cleared silently as if the person backed out. Never unlocks. | The neutral unconfirmed message above |

"No purchase found" never counts as proof of cancellation. It only matters as part of the 90-second "not confirmed yet" stop.

## 4–8. Confirmations
- **5. Hung callback:** after 90 seconds the spinner stops with the neutral line above. It never says "cancelled". If the native call settles later, its result is ignored safely, and Restore or reopening the Plus screen picks up any real purchase.
- **6. Active:** Plus unlocks only when the server confirms an active subscription. Anything only cached or unverified never unlocks Plus during a purchase.
- **7. Pending:** stays pending. The server is never asked to unlock it.
- **8. Restore Purchases:** unchanged. It reads Google Play purchases and asks the server about each one, so it recovers a purchase completed later. The Plus and Profile screens also re-check when opened.
- Monthly and yearly flows, the trial offer, offer tokens, product IDs, prices, server verification and acknowledgement, and iPhone billing are unchanged.

## 9. Visibility / app-return signals
- **Removed** from the purchase wait (`waitForVerifiedEntitlement`): no more `visibilitychange` listener and no "only check when visible" condition. Background checks run on a timer no matter what.
- **Kept:** the Plus screen's existing refresh when the app comes back from the background. That fires reliably on a real app switch (not the Google sheet overlay), only refreshes status, and is shared with the iPhone path. Say the word if you want it removed too.
- No native resume event is added (no new package).

## 10. Exact changes: one file only, `src/lib/iap-android.ts`
- **New `probeAndroidEntitlement()`** returns "active" | "pending" | "none" | "unknown". It returns "active" only when the server confirms. `checkAndroidEntitlement()` stays as it is for Restore, Plus and Profile.
- **`waitForVerifiedEntitlement()`**: drop the visibility listener and the visibility condition. Use the probe every 8s. Resolve "verified" only on a server-confirmed active result. Change the timeout from 180s to 90s and rename the result to "unconfirmed".
- **`purchaseAndroid()`**:
  - "unconfirmed" returns `{ status: "error", message: <neutral line> }`.
  - In the catch block, "Purchase is not purchased" runs one probe first:
    - active → success, only after server verification confirms the subscription is active
    - pending → pending
    - none → not completed; clear the spinner quietly
    - unknown → UNCONFIRMED, with the neutral message "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases."
    - UNKNOWN is NEVER treated as cancelled, not completed, or none.
  - For a hung callback: active → verified success; pending → pending; none → keep checking; unknown → keep checking safely; after 90 seconds → the unconfirmed neutral message. The 90-second timeout only gives the screen a way out. It is NEVER proof of cancellation.
  - New diagnostics PLAY_RESULT_NOT_COMPLETED and PLAY_RESULT_UNCONFIRMED. They contain no sensitive data.
- **No change to `src/routes/plus.tsx`**. One open choice: "not completed" can either show no message (recommended) or the existing "Google Play couldn't complete that purchase." Showing no message would mean returning the existing "cancelled" status, which `plus.tsx` already handles silently. That status is used only internally and is never shown as the word "cancelled".

**New wording, needs your approval:** "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases."

Not included: no packages, no build, no publish, no Play Console changes. After you approve, the only check run is the type check.
