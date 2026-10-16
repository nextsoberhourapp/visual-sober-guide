# Next Sober Hour: technical fact-finding audit (Oct 16, 2026)

Read-only. No code, settings, database, billing or Play Console changes were made. This report is not an implementation plan, so there is nothing to build if you approve it.

**Labels:** V = VERIFIED, NV = NOT VERIFIED / CANNOT DETERMINE, NA = NOT APPLICABLE

---

## 1. Android backup
- **Is auto-backup on?** NV. There is no `android/` folder in the project. Codemagic creates it fresh in every build with `npx cap add android` (codemagic.yaml, step "Generate and sync the Android project"). The Capacitor template normally sets `android:allowBackup="true"`, but that is not proof of what's in the release.
- **What could be backed up:** NV. If backup is on, the WebView's storage could be included. That storage holds every `nsh.*` item listed in section 13.
- **Controlling file:** V. It would be `android/app/src/main/AndroidManifest.xml` (generated) plus any `res/xml` backup rules. The codemagic.yaml script only edits the manifest to add BILLING. No backup edits exist in the project.
- **Production setting:** NV. This needs the AAB inspection described in Phase 3.1 of the previous plan.

## 2. Web version
- **Same data as Android?** V. Yes. The Android app loads https://www.nextsoberhourapp.com (capacitor.config.ts `server.url`), so both run the same code and the same storage keys.
- **Storage used:** V.
  - localStorage holds every `nsh.*` key.
  - Cookies: `nsh-owner` (HttpOnly, 8 hours, set only after the owner password is entered). `sidebar_state` exists in `components/ui/sidebar.tsx`, but no screen uses that sidebar.
  - The app's code uses no sessionStorage or IndexedDB.
  - The browser's normal HTTP cache can hold voice audio for 24 hours (see section 5).
  - The two hosting scripts (section 12) may use their own storage: NV.
- **Delete Everything (`lib/wipe.ts`):** V. It removes every localStorage key starting with `nsh.`. That's all it does.
- **What survives:**
  - Refresh: all `nsh.*` data survives. V.
  - Clearing browser data: all of it is removed. V (standard browser behavior).
  - Reinstalling the Android app: wipes the app's WebView data unless Android backup restores it. NV (section 1).

## 3. Guide chat (`routes/guide.tsx`, `lib/guide.functions.ts`)
- **Stored locally?** V. No. Messages live only in screen memory and are lost when the person leaves or reloads. Guide is also excluded from the saved cache (`lib/query-persist.ts`).
- **Fields sent:** V. Only `messages[]` with `role` and `content` (up to 2000 characters each). The client sends the last 10 messages. The server adds a fixed instruction text and an app map.
- **Other context sent?** V. No name, profile, location, contacts or recovery selections. Anything the person types into a message is sent as typed.

## 4. AI Gateway / Gemini
- **Our code:** V. No server function writes AI requests or replies to the database. There are no edge functions.
- **Our logs:** V. Failures log only the error name (`guide`, `adventures`, `animals`). `confidence.functions.ts` lines 134 and 196 log errors. Exact content: NV.
- **Gateway layer:** V. The Lovable AI Gateway keeps a record of each request (time, model, status, token count, cost). The 16 most recent requests show their content stored as a **"redacted" preview**, not empty, so a reduced copy of each request exists at the gateway layer. How long it's kept beyond the visible 7 days: NV.
- **Gemini/Google retention or training:** NV. Nothing in the project's configuration documents this.

## 5. ElevenLabs (`routes/api/voice.ts`, `lib/voice.ts`)
- **Do we store the text?** V. No. It's not saved or logged ("Do not log ... the spoken text").
- **Do we store the audio?** V. Not on our server. The reply carries `Cache-Control: public, max-age=86400, immutable`, so browsers and the WebView may keep it for 24 hours. A shared CDN cache is NV: the request is a POST, which is usually not cached by CDNs.
- **Cache location:** V. The browser/WebView HTTP cache, plus an in-memory clip map in `lib/voice.ts` while the app is open.
- **Retention our code enforces:** V. Up to 24 hours via that header. Delete Everything does not clear it.
- **ElevenLabs' own retention:** NV. It's not in our configuration.

## 6. Google Maps / precise location
- **Path:** V. Location passes through our server first. The phone gets location from the browser/WebView (`navigator.geolocation` in `animals.tsx`, `blueprint.tsx`, `nearby.tsx`) and sends exact latitude/longitude to `findNearby` (`lib/nearby.functions.ts`). The server forwards it to Google Places through the Lovable connector gateway (`connector-gateway.lovable.dev/google_maps`).
- **Logs / database:** V. Not stored in our database. Errors log only the status code ("Never log ... location"). The gateway's own request logging: NV.
- **Stored on the phone:** V. Saved results stay up to 1 hour in `nsh.query-cache`, and the lookup key includes coordinates rounded to 2 decimals (about 1 km). The nearby screen does this; for animals.tsx the key is similar (NV).
- **Search terms:** V. Built in the app, not typed by the user. For example, blueprint sends "fun things to do tonight, coffee, park, activities". The animals and nearby searches are built from selections (exact strings: NV). They're stored only in that same on-phone cache.

## 7. Timer / usage records
- **Table:** V. `public.message_events`.
- **Fields:** V.
  - `id`
  - `session_id`: a random ID generated per timer, not linked to a person
  - `message`: up to 200 characters
  - `activity`: activity title, up to 120 characters
  - `minutes`
  - `shown_at`
  - `completed`
  - `completed_at`
  - `next_action`
- **IP, browser or device info in the table:** V. None. The hosting provider's request logs may record IP and browser info: NV.
- **Retention / automatic expiry:** V. **None.** No scheduled clean-up exists (scheduled-jobs feature not installed; no delete code). There are 86 rows, the oldest from 2026-08-23.
- **Who can access:** V. The server only (row security on, no policies). The owner dashboard sees 30-day totals per message (message, completed, next step).

## 8. Error reporting
- **Provider:** V. Lovable hosting (Cloudflare Workers) worker logs on the server. In the browser, `window.__lovableEvents.captureException` and a hosting-added script `/__l5e/events…js`.
- **What's sent:** V.
  - Browser: error message, stack, page path (`lib/lovable-error-reporting.ts`).
  - Server: anything passed to `console.error`. `lib/error-capture.ts` expands these to include message and stack.
- **Can sensitive content appear?** Partly V.
  - AI, Guide, voice and Maps code logs only names or status codes.
  - `__root.tsx:47` and `play-billing.functions.ts:11` log whole error objects.
  - `play-billing.server.ts` lines 58, 103 and 128 log Google's full error replies.
  - Whether these can contain purchase tokens or user text: NV.
  - Stories, notes and contacts are never sent to the server, so they can't appear in server logs. V.
- **Retention:** NV. It's not in our configuration.

## 9. Google Play billing (`lib/play-billing.*`, `lib/iap-android.ts`)
- **Stored on our server:** V. None of these:
  - purchase token
  - order ID
  - subscription ID
  - plan
  - expiry
  - Google account info
  - entitlement
  
  The token is checked live with Google and not saved. The only database tables are beta_settings, beta_testers and message_events.
- **Server reply:** V. Active (yes/no), expiry, base plan and subscription state.
- **On the phone:** V. `nsh.plus.android` = "1" (Plus on/off only). Tokens stay in screen memory during the purchase.
- **Logs:** see section 8. Error replies are logged.

## 10. Stripe / Founding Supporter
- **What Stripe sends back:** V. Nothing. The button is a plain link to `buy.stripe.com/...` (`founding-supporter.tsx:100`). There's no webhook, return handling or Stripe package.
- **What NSH stores:** V. No name, email, amount, receipt, customer ID or payment ID.

## 11. Tester codes (`lib/beta.functions.ts`, `lib/beta.ts`)
- **Sent:** V. The code only (trimmed, uppercase, up to 40 characters).
- **Logged or stored?** V. Our code doesn't log or record it. Hosting request logs: NV.
- **Returned:** V. Either `{ok:true,label,code}` or `{ok:false,reason}`, where reason is one of unknown, paused, removed or expired. Saved on the phone in `nsh.beta`, with `nsh.beta.checkedAt`.
- **Retention:** V. Tester rows stay until the owner removes them (1 row now). Nothing is recorded per attempt.

## 12. Advertising / analytics / tracking
- **Packages and app code:** V. No advertising, analytics, Meta, GA, Google Ads, TikTok, session-replay, fingerprinting or marketing packages, and no such tags in our code.
- **Live site:** V. The hosting adds two scripts on its own:
  - `/~flock.js` sends page-visit analytics to `api.tinybird.co`. These are Lovable's hosting traffic stats, so "no third-party analytics" is **not** true as worded.
  - `/__l5e/events…js` is an error/event reporter.
  - What these two collect (IP, browser fingerprinting, cookies): NV.
- **Behavioral ad trackers:** V that none are present in the app's code or the live page's tags.

## 13. Delete Everything: what it removes

| Item | Where | Removed? |
|---|---|---|
| Name, photo, contacts, phone numbers, mood, energy, triggers, faith settings (spiritual, tradition, reading style), interests, cause, liked/rejected, body, budget, social, mobility, voice | `nsh.profile` | YES |
| Stories (with photos) | `nsh.stories` | YES |
| Saved spots | `nsh.savedSpots` | YES |
| Wins / hours protected / activity history | `nsh.wins` (last 500) | YES |
| Drink favorites, drink-trigger toggle | `nsh.drinkFavorites`, `nsh.drinkTrigger` | YES |
| Pet / place / vibe | `nsh.animals` | YES |
| Saved AI ideas and nearby results | `nsh.query-cache` | YES |
| Tester code | `nsh.beta`, `nsh.beta.checkedAt` | YES |
| Plus status | `nsh.plus.cache`, `nsh.plus.android` | YES (local copy only; the Google subscription is unaffected) |
| Notes | no notes field exists | NA |
| Guide chat history | not stored | NA |
| Voice audio in the browser cache | HTTP cache | NO |
| Owner sign-in cookie | `nsh-owner` | NO |
| Hosting scripts' storage | unknown | NV |
| Server timer records / Android backup copies | server / Google | NO / NV |

## 14. Saved on the phone vs. temporary
- **Saved (V):**
  - in `nsh.profile`: body, mobility, budget, interests, triggers, faith tradition, reading style, trusted-contact phone numbers
  - pet/place/vibe in `nsh.animals`
  - drink favorites in `nsh.drinkFavorites`
  - hours protected in `nsh.wins`
- **Temporary, not saved directly (V):**
  - "what drinking used to help with" (the confidence goal)
  - intimacy focus
  
  Their AI results are kept for 1 hour in `nsh.query-cache`. Whether the goal or intimacy text is part of that saved lookup key: NV.
- **Also sent to the AI (V):** `cause` (up to 60 characters), triggers (up to 8 × 40 characters), and the faith/secular settings, via `adventures.functions.ts`. Animals and confidence send triggers too.

## 15. Admin access
- **Sign-in:** V. A single owner password (`ADMIN_PASSWORD`) on `/admin` creates an 8-hour HttpOnly cookie. There's no limit on login attempts.
- **What the owner can see:** V.
  - Tester list: code, label, active, expiry, created date.
  - Timer message statistics: 30-day totals only.
- **What the owner cannot see:** V. Purchase information, AI prompts, user content, contacts or location. Error logs are visible only in the Lovable workspace, not in the app.

## 16. Android permissions
- **Current build's list:** NV. The merged manifest isn't in the project.
- **Expected, not confirmed:**
  - INTERNET (Capacitor)
  - BILLING: the build step guarantees it. V
  - Location: `@capacitor/geolocation` is installed, and location is used through the WebView for nearby places. Fine vs. approximate: NV
  - VIBRATE (haptics, for the success buzz)
- **Not used anywhere in the code:** contacts (they're typed in by hand), camera and microphone plugins, notifications. V
- **Photos:** a normal file-picker in `lib/photo.ts` needs no permission. V

## 17. Notifications
V. None. There's no notification plugin, push service or scheduled alert code, so no lock-screen content. The only `Notification` mention is a haptics vibration type.

## 18. Age
- **In the app:** V. "18+" appears on the Dating & intimacy card (`index.tsx:266`). The Terms say "for adults 18+" (`terms.tsx:35`). The live Privacy Policy says "not intended for anyone under 13" (`privacy-policy.tsx:88`). These conflict.
- **Age check:** V. There is no age gate in the code.
- **Play target-audience setting:** NV. That's in Play Console, which I can't see.

## 19. Contact and URLs
- `hello@nextsoberhourapp.com` appears in Terms (`terms.tsx:81`). V. The Privacy Policy has no email; it points to the Support page. V. Whether the inbox actually receives mail: NV.
- https://www.nextsoberhourapp.com/privacy-policy returns 200. V.
- Its canonical tag still points to `https://visual-sober-guide.lovable.app/privacy-policy`. V
- The old Lovable URL redirects (302) to the www page. V.
- `nextsoberhourapp.com` without www did not connect, since its DNS is still pending. V.

## 20. Absolute claims
- **"We do not sell personal information":** NV as a legal claim. No code sells or transfers data for money. V
- **"We do not rent personal information":** NV, same basis.
- **"We do not use personal information for targeted advertising":** V that there's no ad code or ad tags. Hosting analytics (section 12) is not advertising, but what it collects is NV.
- **"We do not use third-party advertising trackers":** V for the app's code and the live page's tags. The hosting analytics script is a third-party analytics script, not an ad tracker, but its full behavior is NV.

---

**Side note:** `package.json` now lists `@lovable.dev/vite-tanstack-config` 2.26.5 (previously 2.25.3). It was observed only, not changed.
