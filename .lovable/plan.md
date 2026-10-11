# Revise: one-time guard on the late-purchase safety net

The safety net is already in `src/lib/iap-android.ts` (type check passed, not published). This revision adds a guard so a purchase can't be processed twice.

## Where duplicates could happen
- Normal polling and the late path don't overlap for the same attempt. The late path starts only after the 20s limit, when polling has stopped without confirming anything.
- A duplicate is still possible if another check confirms the same purchase first: Restore purchases, or the Plus/Profile screen's check when opened. The late answer could then verify it a second time.

## The guard (one file: `src/lib/iap-android.ts`)
1. Add a small in-memory list of purchases already confirmed in this session: `const verifiedTokens = new Set<string>()`.
2. In `serverVerify()`, when the server returns active, add that purchase to the list. This covers every path: purchase, polling, the "not purchased" re-check, Restore, and the Plus/Profile check.
3. In `handleLatePurchase()`, add a one-time `handled` flag for each attempt, and skip the server check entirely if:
   - this attempt was already handled, or
   - that purchase is already on the confirmed list, or
   - Plus is already saved on the device (`cachedAndroidPlus()` is true).
4. Otherwise, the flow is unchanged: one server check, then save Plus only if the server confirms active.

## Result
- Each purchase is verified, and acknowledged, at most once per session by this app. The server also acknowledges only while Google still reports "pending acknowledgement".
- Plus is never saved from a failed, pending, rejected or stale result.
- Everything else stays as it is: the 20s escape, the 8s checks, the message wording, Restore, monthly/yearly/trial, the server check, screens, packages.

## After editing
Type check only. I'll report the exact lines changed. Nothing is published, built or deployed.
