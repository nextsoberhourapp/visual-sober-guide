# Fix: slow Google Play checkouts can be cut off by the 20-second limit

## Confirmed problem
In `src/lib/iap-android.ts`, the 20-second limit starts when the Google Play sheet opens, not when it closes. If someone takes longer than 20 seconds to pay (new card, fingerprint, reading the trial terms), the Plus screen shows "Google Play hasn't confirmed a purchase yet…". Their purchase is real, but Plus doesn't unlock in that session until they tap Restore purchases or reopen the Plus/Profile screen. The late answer from Google is currently thrown away.

## Proposed fix (one file: `src/lib/iap-android.ts`)
Keep the 20-second limit you approved for cancels. Add one safety net:
- After the 20-second message shows, keep listening for Google's late answer to the original purchase.
- If Google returns a completed purchase, send it to the server check (unchanged). Only if the server confirms an active subscription: save Plus on the device and record a `PLAY_RESULT_SUCCESS` (via: late_purchase) diagnostic.
- Plus then shows as unlocked the next time the Plus or Profile screen opens. That's the same refresh that happens today; nothing new is added to the screens.
- Pending, failed or unanswered late results do nothing, as today.

## Not changed
The 20-second cancel behavior, the neutral message, monthly/yearly/trial flows, product IDs, offer tokens, how the server checks purchases, Restore Purchases, iPhone, the website, the Plus and Profile screen files, packages, Play Console.

## Alternative (not recommended)
Raise the limit back to 90 seconds. That covers slow checkouts but brings back the long spinner after a cancel.

## After editing
Type check only. Nothing is published, built or deployed.
