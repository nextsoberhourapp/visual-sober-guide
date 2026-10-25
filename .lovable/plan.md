# Final release-readiness audit (read-only, no changes)

## 1. Test and build health: PASS
- Full suite: **412/412 passed**, run just now.
- Type check: clean.
- Build log: no errors.
- Package changes since the last release are router, start and config version bumps plus three database tools. They are covered by the suite and the build. The only real-device risk is navigation, which test #7 covers.

## 2. Security: PASS (code)
- **Paid-service limits (S1–S3):** present, and they fail closed.
  - AI: 10 per minute, 150 per day, 3000 per day across all users.
  - Voice: 30 per minute, 400 per day, 6000 global.
  - Maps search: 10 per minute, 100 per day, 2000 global.
  - Maps details: 90 per minute, 800 per day, 8000 global.
- **Owner sign-in limit (S4):** 5 per minute and 20 per day per visitor, with no shared bucket.
- **Visitor-address diagnostic:** still owner-only. It returns only present, valid and family. Preview showed valid IPv6, and the code path is unchanged.
- **Raw IP:** never logged or stored. Only an HMAC of the address, scoped to the UTC day, is used.
- **Debug surfaces:** none visible to ordinary users. `/admin` is not linked and needs owner sign-in.

## 3. Privacy and content: PASS
- **Guide notice:** present above the box and linked for screen readers. Contrast is 7.1:1 in Light and 8.3:1 in Dark.
- **Research labels:** all nine are now neutral "Idea to try" labels.
- **Health claims:** the softened wording is in. No new medical or treatment claims were found.
- **Privacy policy:** current. It covers the AI opt-in and what is sent, Lovable AI, that Guide redaction is best effort, ElevenLabs, Google Maps coordinates sent only on tap, and timer records. It does not block publish.
- **Play Store data-safety form:** it lives outside the code. Manually confirm it still matches the policy: AI text, voice text, location on tap, and timer records.

## 4. Android release model
- **App address:** `https://www.nextsoberhourapp.com`.
- **Publishing:** updates the installed Android app on its next launch, with no new Play binary.
- **Android files:** none changed since the last publish. Nothing in Preview needs a new binary.
- **Version:** versionCode 3, versionName 1.0.2.

## 5. Purchases and billing
- The Android price, purchase and restore code and the server check are unchanged.
- No change since the last release touches billing.
- Real purchase and restore can only be tested after Publish.
- If billing breaks after Publish, you can restore the previous version in Lovable.

## 6. AI, Voice and Maps
- Normal use fits well under the limits: one person rarely makes more than a few calls a minute.
- **Code:** no blockers.
- **External settings code can't verify:** Lovable AI credit limits, the ElevenLabs usage cap, the Google Cloud budget and quota, and the Maps key restrictions.

## 7. Known open items
| Item | Class |
|---|---|
| Provider spend caps (Lovable AI, ElevenLabs, Google Cloud) | BLOCKER BEFORE PUBLISH (manual, outside the code) |
| Owner password at least 20 random characters | BLOCKER BEFORE PUBLISH (manual) |
| "Fits 5 min" display flag | PRODUCT DECISION |
| CSP / frame protection | NON-BLOCKING HARDENING |
| Dependency advisories: server-side AI, zod and yaml libraries (high/moderate DoS-type) | NON-BLOCKING HARDENING |
| **@capacitor/android 8.5.0 critical advisory** (remote content at the app origin; fixed in 8.5.1) | NON-BLOCKING for this web publish. It lives in the installed binary, not the site, so a web publish can't fix it. Bump it in the **next Play binary**. |
| Guide redaction is best effort only | NON-BLOCKING (disclosed in the notice and the policy) |
| No server-side consent check | NON-BLOCKING HARDENING |
| Package upgrades and Android device risk | POST-PUBLISH CHECK |

## 8. Release diff
- Publishing deploys **all** of Preview at once. That includes:
  - the expanded activity library and wording fixes
  - Light/Dark/System appearance
  - the paid-service and owner sign-in limits
  - AI consent and Delete Everything hardening
  - the Guide notice and content cleanup
  - the router package updates
  - the owner-only visitor-address diagnostic
- Nothing unexpected was found.
- **Visitor-address diagnostic:** fine to leave in for the release candidate. It is owner-only, shows no address and is useful for the post-publish Android IP check. Remove it later.

## 9. Rollback
Lovable lets you restore an earlier version and republish it. Safest action: if a blocker fails after Publish, restore the last good version from version history in Lovable and republish. Phones pick it up on their next launch.

## 10. Verdict
**GO WITH MANUAL PRE-PUBLISH CHECKS**

Minimum before pressing Publish:
1. Set or confirm spending caps for Lovable AI, ElevenLabs and Google Cloud, and confirm the Maps key restrictions.
2. Confirm the owner password is at least 20 random characters.
3. On the Samsung in Chrome against Preview: AI consent, timer ("Take a breather"), Guide notice and theme switch.

Right after Publish, run the post-publish Android blocker tests: the right site loads, the visitor address check, restore and purchase, normal use not showing "busy", location, the trip to Maps and back, and the back button.
