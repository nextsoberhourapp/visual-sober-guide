# Pilot-readiness audit: Sync Recovery Community (Oct 10–11)

Audit only. Nothing was changed, built or published. Everything below was checked in the current code unless marked "unverified".

## 1. Does tester access bypass the Plus paywall?
- There is **no paywall to bypass**. No screen, feature, AI call or voice feature checks Plus or tester status. Every feature is open to everyone, on the web and on Android.
- The tester flag (`isBetaTester()` in `src/lib/beta.ts`) is defined but **never used** anywhere. The only checks are the code check on `/beta` and the re-check when the app opens (`__root.tsx`).
- Result: pilot participants already have full access, with or without a tester link. The tester link only labels them and lets you turn access off. Turning it off doesn't lock anything, because nothing is locked.
- Plus only changes the Plus screen button ("You're on Plus") and, on Android, the Profile "Plan" line and the Go Plus button.

## 2. Android Google Play billing: what's still broken or unverified
Confirmed in code: product/base plans/offer, server verification and acknowledgement, Restore, cancel/pending/unknown handling with the 90-second way out, and the Profile Plus display.
Unverified (no phone test on record):
- A full monthly and yearly purchase on the current published version, including the trial offer, and whether the trial falls back for people who aren't eligible.
- Cancel clearing the spinner quietly. That only happens if the add-on returns "Purchase is not purchased". If it hangs instead, people wait up to 90 seconds.
- Whether the **Production** app includes the billing add-on (see 3).
- Renewal, expiry and refunds. Status is only re-checked when the app opens. There are no Google notifications to the server, so a refunded user stays Plus until the next check.
- Diagnostics are still shown on the Plus screen ("Diagnostics (testing only)"). Pilot users will see them.

## 3. New AAB or is publishing the website enough?
- The Android app loads `https://www.nextsoberhourapp.com` (`capacitor.config.ts`), so **website changes reach every installed app after a publish**. No new AAB is needed for those.
- A new AAB is needed **only if** the Production build was made before the billing add-on (`@capgo/native-purchases`) was added. Without it, Continue shows "unavailable". Codemagic is set to versionCode 3 / 1.0.2. Which build is in Production can't be seen from here (unverified).
- **For the pilot, billing isn't needed at all**, because nothing is locked. So no new AAB is needed for the pilot either way.

## 4. Can iPhone participants use the website instead?
- Yes. The website has every feature and nothing is locked. On the website, Plus "Continue" just goes to Profile, so no payment is taken.
- Risks: the website's Plus screen shows prices but can't take payment, which could confuse people. Profile on the website always shows "Free". Voice, location and nearby places depend on Safari permissions. Add the site to the Home Screen for an app-like feel.

## 5. Pilot-blocking risks
- Not a blocker: nothing is locked, so access can't fail.
- Real risk: pilot users tap Continue on Android Plus and pay for something that unlocks nothing extra. Fix: tell the pilot group not to subscribe, or hide Continue for testers.
- Diagnostics text visible on the Plus screen.
- The two inaccurate privacy lines from the earlier audit are still uncorrected (you chose to leave them). That matters more with a recovery community.
- Custom domain `nextsoberhourapp.com` (without www) is still awaiting DNS. Share only the `www.` link.
- Tester access is re-checked at most every 30 minutes, and only when the app opens.

## 6. Checklist
MUST FIX THIS WEEKEND
1. Decide: is the pilot free full access? (It already is.) If yes, either hide Plus Continue for testers or tell participants not to subscribe. (Small code change, if wanted.)
2. Hide the diagnostics block for non-testers, or hide it everywhere. (Small.)
3. Create pilot tester links in `/admin` and test one on an Android phone and an iPhone in Safari.
4. Smoke-test the main flow on both: home, pick an activity, timer, celebration, voice, nearby, Profile.
5. Share only `https://www.nextsoberhourapp.com`.
6. Publish once after items 1–2.

CAN WAIT UNTIL AFTER PILOT START
- Real Google Play purchase, cancel and restore tests on Internal Testing, and checking which build is in Production.
- Google notifications for renewals, refunds and expiry.
- Correcting the two privacy lines (recommended soon).
- Actually locking Plus features, with testers bypassing via `isBetaTester()`.
- DNS for the domain without www.

## 7. Estimate (focused hours)
- Must-fix items 1–2 plus publish: about 1–1.5 hours.
- Tester links and phone smoke tests on Android and iPhone: about 1.5–2 hours, mostly your time on devices.
- Total to pilot-ready: **about 3–4 focused hours**. Doable this weekend.
- Later billing hardening (notifications plus a full purchase test pass): about 4–6 hours, plus a new AAB only if Production lacks the add-on.
