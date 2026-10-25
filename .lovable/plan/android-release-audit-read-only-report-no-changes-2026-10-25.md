# Android release audit (read-only report, no changes)

## Facts
- **A. Version/build:** set at build time in the build pipeline file: versionCode **3**, versionName **1.0.2**. There's no Android folder in the project; it is generated fresh each build.
- **B. server.url:** `https://www.nextsoberhourapp.com`. Allowed navigation: www, the bare domain and visual-sober-guide.lovable.app. HTTPS only, no cleartext, background color #1a1f26.
- **C. Points to www.nextsoberhourapp.com:** yes.
- **D. Native changes since the last publish (b742925):** the app config, build pipeline, icons and Android guide have not changed. `package.json` changed only on the web side: router/start/config bumps plus drizzle-kit, drizzle-orm and postgres. No Capacitor or billing plugin versions changed.
- **E. New Play binary needed?** No. Publishing the website updates the installed app on its next launch or reload, because it loads the live site. The flip side: a bad publish reaches phones at once, with no store review in between.
- **Important:** Preview is not what the phone loads. The phone always loads the live site. So every Android test below can only run **after** Publish, unless you open Preview in Chrome on the phone. That is a partial stand-in: no billing, no app shell, no Android back-button bridge.

## Prioritized checklist
Timing: "Chrome-pre" means it can be checked in Preview using Chrome on the phone before Publish. "Post" means it needs the published release candidate inside the installed app.

| # | Test | Steps | Expected | Severity | When |
|---|---|---|---|---|---|
| 1 | Loads the right site | Force-stop the app, open it, go to Profile/About. Turn on airplane mode, then relaunch. | The live custom domain loads in the app shell with no browser bar. Offline shows the dark background or an error, not a white flash or another domain. | BLOCKER | Post |
| 2 | Visitor address check (trusted IP gate) | Owner opens `/admin` in the app, signs in and scrolls to the bottom. | "Visitor address check" shows present / valid / v4 or v6, with no raw address. If it is missing or invalid, the paid-call limits fail closed and AI, Voice and Maps break. | BLOCKER | Post (also on the custom domain in Chrome) |
| 3 | Restore and purchase | On the Plus screen, wait for prices to load. Tap Restore with a tester account that is already subscribed. Then make one new test purchase with a license-tester account, then cancel it. | Real Google prices show. Restore unlocks Plus. Purchase unlocks only after the server confirms it. Cancel clears the spinner quietly. No endless "working". | BLOCKER | Post |
| 4 | Paid-call limits don't block normal use | Use AI ideas, Listen and Find near me about 3 times each. | All work. No "busy" message at normal use. | BLOCKER | Post |
| 5 | Location allowed / denied | Fresh install or cleared permission. Tap FIND A PLACE NEAR ME, allow, and get results. Then deny in Android Settings and tap again. | The notice shows before the permission prompt. Allow gives results. Deny gives a clear message, no hang, and other screens still work. Android uses the app view's built-in location, not the iOS path. | HIGH | Post |
| 6 | Hand-off to Maps and return | Open a destination-first card (scenic drive, animals farm, confidence), tap FIND ... NEAR ME, pick a result and open it in Maps. Press back or switch back to the app. | Google Maps opens outside the app. Returning lands on the same screen with results kept, not a reload to home or a blank screen. | HIGH | Post |
| 7 | Android back button | Go deep into Game Plan, a deck and the timer, then press the system back button repeatedly. | It steps back one screen at a time and exits only from home. It never closes the app mid-flow. | HIGH | Post |
| 8 | AI consent | Fresh state: open an AI screen and choose "not now". Built-in cards only, no AI. Accept, close and relaunch: it stays accepted. Delete Everything: the app reloads and consent is asked again. | Consent persists across relaunch and is revoked by Delete Everything. | HIGH | Chrome-pre and Post |
| 9 | Appearance | Fresh install: should follow System. With System on, switch the phone's dark mode while the app is open, then relaunch. Pick Light, then Dark, and relaunch. | It follows the phone live and after relaunch. Manual Light/Dark sticks. No white flash at startup in dark mode. Status bar color is acceptable. | HIGH | Post (live switch partly Chrome-pre) |
| 10 | Voice / Listen | Tap Listen on a short card and on a long Game Plan or Faith reading. Lock the screen during playback, then return. | Long text plays fully in parts with no error or cut-off (900-character server cap). Stop works. No stuck audio after leaving the screen. | HIGH | Post |
| 11 | Timer | Start a timer from a built-in idea and from Triggers "Ride out the craving". Background the app for 1 minute, then return. | The minutes are correct. The Triggers timer reads "Take a breather". It stays correct after returning. The finish screen shows. | HIGH | Chrome-pre and Post |
| 12 | Guide notice | Open Guide in Light and in Dark. Turn on TalkBack and focus the message box. | The notice shows above the box before you type and is readable. TalkBack reads the notice when the box is focused. | MEDIUM | Chrome-pre and Post |
| 13 | Skip / Like | Skip 2 ideas and like 1 in Stress/Quiet. Close the app fully and reopen. | Skipped ideas stay gone and the liked one stays liked. Delete Everything clears both. | MEDIUM | Chrome-pre and Post |
| 14 | Game Plan | Answer every question, including "Not sure". Use back mid-flow, change one answer and finish. | The plays show and changing an answer updates them. No blank screen. | MEDIUM | Chrome-pre |
| 15 | Seated vs light/athletic | Set movement to seated and browse ideas. Then set it to athletic. | Seated: jog, stairs, skate, pool swim and pickup game never show, but shower reset can. Athletic: those ideas can appear. | MEDIUM | Chrome-pre |
| 16 | "Fits 5 min" flag | Set the profile to 60 minutes and browse ideas. | Note any card labeled with a much shorter time. This is a known, unresolved display question, not a crash. Decide whether it's acceptable. | LOW (product call) | Chrome-pre |
| 17 | Rotation and resume | Rotate on a deck and on the timer. Leave the app for 10+ minutes, then resume. | The layout holds and nothing resets or duplicates. | LOW | Post |
| 18 | Share | Share an idea or plan. | The Android share sheet opens, or the copy fallback works. | LOW | Post |

## Diagnostics that must not reach ordinary users
- **Visitor address check on `/admin`:** owner-only, after sign-in, and `/admin` isn't linked. Acceptable for release, but plan to remove it once test #2 passes.
- **Google Play diagnostics:** the in-app panel was removed earlier. The purchase log lines still go to the device console, without purchase tokens. Not visible to users.
- **Check:** as an ordinary user, the app shows no debug text anywhere.

## Package risk needing a real device
The router/start updates affect navigation and screen loading. That makes tests 1, 6, 7 and 17 the real-device checks. The database tools are server-side only.

## F. Minimum to run on Moe's Samsung before authorizing Publish
Before Publish, the installed app can't run the new code. So do these in **Chrome on the Samsung**, against Preview: 8, 11, 12, 13, 14, 15 and 9 (live theme switch).

Then publish as a release candidate. Right away, run **1, 2, 3, 4, 5, 6 and 7** in the installed app. If any BLOCKER fails, roll back to the previous version in Lovable.
