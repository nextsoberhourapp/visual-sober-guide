# Next Sober Hour: fact-finding audit (Oct 16, 2026)

Read-only. Nothing was changed. If you approve this, nothing gets built — the policy fixes listed at the end are suggestions only.

Labels:
- **V** = VERIFIED
- **NV** = NOT VERIFIED / CANNOT DETERMINE
- **NA** = NOT APPLICABLE
- **UP** = UNVERIFIED — NEEDS PROVIDER DOCUMENTATION

## 1. Android backup
- **Is auto-backup on?** NV. The native Android folder isn't stored in this project. Codemagic generates it fresh on each build (`codemagic.yaml`, step "Generate and sync the Android project", `npx cap add android`). Capacitor's default template usually turns backup on, but that doesn't prove the release does.
- **What data could be included:** NV. If backup is on, it could include the WebView's storage, which holds every `nsh.*` item in section 13.
- **Controlling file:** V. The generated `android/app/src/main/AndroidManifest.xml` (`allowBackup`, `fullBackupContent`, `dataExtractionRules`). Codemagic edits that file only to add BILLING.
- **Production setting:** NV. This needs the released AAB file inspected with bundletool's `dump manifest` command.

## 2. Web / PWA storage
- **Web version:** V. www.nextsoberhourapp.com runs the same code the Android app loads (`capacitor.config.ts` `server.url`).
- **Installable "PWA":** V. None. There's no app manifest or service worker; `public/` has only `favicon.png` and `robots.txt`.
- **Storage used:** V.
  - localStorage: all `nsh.*` keys.
  - Cookie `nsh-owner`: HttpOnly, 8 hours, owner sign-in only (`lib/beta.functions.ts` `sessionConfig`).
  - The `sidebar_state` cookie code exists but no screen uses it.
  - No sessionStorage or IndexedDB in our code.
  - The browser HTTP cache may hold voice audio (section 5).
  - The two scripts the hosting adds may use their own storage: NV.
- **Delete Everything (`lib/wipe.ts` `wipeEverything`):** V. Removes every localStorage key starting with `nsh.` and nothing else.
- **What survives:**
  - Refresh: all `nsh.*` data survives. V
  - Clearing browser data: everything is removed. V
  - Android reinstall: wipes the app's data unless an Android backup restores it. NV

## 3. Guide chat (`routes/guide.tsx` `Guide`, `lib/guide.functions.ts` `askGuide`)
- **Stored locally?** V. No. Messages are kept only while the screen is open and are lost on leave or reload. Guide is excluded from the saved cache in `lib/query-persist.ts`.
- **What's sent besides the last 10 messages:** V. Only a fixed instruction text and a fixed "app map" added by the server. Each message is `role` + `content`, up to 2,000 characters.
- **Name, profile, location, contacts, recovery selections:** V. Never added automatically. Anything the user types into a message is sent exactly as typed.

## 4. AI Gateway / Gemini
- **Our code:** V.
  - No AI request or reply is saved to the database. There are no edge functions.
  - Failures log only the error name: `askGuide`, `generateAdventures`, `generateAnimalIdeas`.
  - `confidence.functions.ts` lines 134 and 196 also log errors; exact content is NV.
- **Prompts/replies in our logs:** V. Not written by our code.
- **Gateway request records:** V. Lovable's AI Gateway keeps per-request records for this project (time, model, tokens, cost). The 16 most recent show a stored **"redacted" preview** of the content.
- **Gateway, Gemini or Google retention and training beyond that:** UP.

## 5. ElevenLabs (`routes/api/voice.ts`, `lib/voice.ts`)
- **Do we store the text?** V. No. It isn't saved or logged; on failure only the status code is logged.
- **Do we store the audio?** V. Not on our server.
- **Is there a cache?** V. Yes:
  - In memory: a list in `lib/voice.ts` (`cache` Map, lasts until the app closes).
  - The reply header is `Cache-Control: public, max-age=86400, immutable`, so the browser/WebView may keep it for up to 24 hours.
- **Retention our code enforces:** V. Up to 24 hours via that header. Delete Everything does not clear it. Whether a CDN caches it is NV; the request is a POST, which is usually not cached.
- **ElevenLabs' own retention:** UP.

## 6. Google Maps / location (`lib/nearby.functions.ts` `findNearby`)
- **Direct or through our server?** V. Through our server. The phone gets location via `navigator.geolocation` (`nearby.tsx`, `animals.tsx`, `blueprint.tsx`). It then sends the exact latitude and longitude to our server, which forwards them to Google Places through `connector-gateway.lovable.dev/google_maps`.
- **Logged or saved?** V. Not in our database or our logs; only status codes are logged.
- **Gateway, hosting or Google request logs:** UP.
- **On the phone:** V. Results stay up to 1 hour in `nsh.query-cache`. The saved lookup key includes coordinates rounded to 2 decimals (about 1 km) on `nearby.tsx`. For animals.tsx it's similar (NV).
- **Search terms:** V. Built by the app, not typed. For example, `blueprint.tsx` `NEARBY_QUERY` is "fun things to do tonight, coffee, park, activities". They're stored only in that on-phone cache. Exact wording on the other screens: NV.

## 7. Timer / usage records (`lib/analytics.functions.ts`)
- **Table:** V. `public.message_events`.
- **Fields:** V.
  - `id`
  - `session_id`: a random ID per timer, made in `hour.tsx`
  - `message`: up to 200 characters
  - `activity`: up to 120 characters
  - `minutes`
  - `shown_at`
  - `completed`
  - `completed_at`
  - `next_action`
- **IP, browser or device info:** V. None in the table. Whether hosting request logs record IP or browser info: UP.
- **Retention:** V. **None and no auto-expiry.** There is no scheduled clean-up job and no delete code. There are 86 rows, the oldest from 2026-08-23.
- **Who can access:** V. The server only (row security on, no policies). The owner dashboard (`getMessageStats`) shows 30-day totals per message.

## 8. Error reporting
- **Provider:** V. Lovable hosting on Cloudflare Workers (server logs). In the browser, `window.__lovableEvents.captureException` (`lib/lovable-error-reporting.ts`), plus the hosting-added `/__l5e/events…js`.
- **What's sent:** V.
  - Browser: error message, stack trace, page path.
  - Server: whatever `console.error` receives, expanded with message and stack by `lib/error-capture.ts`.
- **Can sensitive content appear?**
  - Stories, notes and contacts never reach the server, so they can't appear in server logs. V
  - The AI, Guide, voice and Maps code logs only names or status codes. V
  - Some code logs complete error objects or Google's full error replies (`__root.tsx:47`; `play-billing.functions.ts:11`; `play-billing.server.ts:58,103,128`). Whether those can contain purchase details or user text: NV.
- **Retention:** UP.

## 9. Google Play billing
- **Stored on our server:** V. None of these: purchase token, order ID, subscription ID, plan, expiry, Google account info, entitlement.
- **How it works:** V. The token is checked live with Google (`verifyPlayToken`) and isn't saved. The only database tables are `beta_settings`, `beta_testers` and `message_events`.
- **Server reply:** V. Active (yes/no), expiry, base plan and state.
- **On the phone:** V. `nsh.plus.android` = "1", plus `nsh.plus.cache` (iOS/web).
- **Logs:** V/NV as in section 8.

## 10. Stripe
- **What Stripe sends back:** V. Nothing. `founding-supporter.tsx:100` is a plain link to `buy.stripe.com`, with no webhook, return handling or Stripe package.
- **What we store:** V. No name, email, amount, status, receipt, customer ID or payment ID.

## 11. Tester codes (`lib/beta.functions.ts` `checkCode`)
- **Sent:** V. The code only: trimmed, uppercase, up to 40 characters.
- **Logged or stored?** V. Not by our code. Hosting request logs: UP.
- **Server reply:** V. Either `{ok:true,label,code}` or `{ok:false,reason}`, where reason is unknown, paused, removed or expired. It's saved on the phone as `nsh.beta` and `nsh.beta.checkedAt`.
- **Records kept:** V. Tester rows stay until the owner removes them; there is 1 row now. Nothing is recorded per attempt.

## 12. Analytics / ads / tracking
- **In our packages and code:** V. None of these: analytics or ad SDK, Google Analytics, Google Ads, Meta, TikTok, session replay, fingerprinting, marketing or behavioral trackers.
- **On the live site:** V. Two scripts are added by the hosting, not by us:
  - `/~flock.js`: sends page-visit data to `api.tinybird.co`. This is hosting analytics, so **analytics is present**.
  - `/__l5e/events…js`: error/event reporting.
- **What those two scripts collect** (cookies, IP, fingerprinting): UP.

## 13. Delete Everything

| Item | Where | Clears? |
|---|---|---|
| Name, photo, contacts, contact numbers, mood, energy, triggers, faith settings, interests | `nsh.profile` | YES |
| Stories | `nsh.stories` | YES |
| Notes | no such field | NA |
| Saved spots | `nsh.savedSpots` | YES |
| Wins / hours protected / activity history | `nsh.wins` | YES |
| Drink favorites, drink-trigger toggle | `nsh.drinkFavorites`, `nsh.drinkTrigger` | YES |
| Pet / place / vibe | `nsh.animals` | YES |
| Saved AI ideas and nearby results | `nsh.query-cache` | YES |
| Guide chat history | not stored | NA |
| Tester code | `nsh.beta`, `nsh.beta.checkedAt` | YES |
| Plus status | `nsh.plus.cache`, `nsh.plus.android` | YES (local copy only) |
| Voice audio in the browser cache | HTTP cache | NO |
| Owner cookie | `nsh-owner` | NO |
| Hosting scripts' storage | unknown | NV |
| Server timer records / any Android backup | server / Google | NO / NV |

## 14. Saved vs. temporary
- **Saved in `nsh.profile` (V):** body, mobility, budget, interests, triggers, tradition, reading style, `cause`, contact phone numbers.
- **Saved elsewhere (V):**
  - pet, place, vibe: `nsh.animals`
  - drink favorites: `nsh.drinkFavorites`
  - hours protected: `nsh.wins`
- **Temporary (V):** "what drinking used to help with" and intimacy focus. They're not saved directly, but the AI results are saved for 1 hour in `nsh.query-cache`. Whether that saved key includes their text: NV.

## 15. Admin access
- **Sign-in:** V. One owner password (`ADMIN_PASSWORD`, `ownerSignIn`), giving an 8-hour cookie. There's no limit on attempts.
- **Owner can see:** V. The tester list and 30-day timer message totals.
- **Owner cannot see in the app:** V. Purchase info, AI prompts, user content, error logs.

## 16. Android permissions
- **Current build's full list:** NV. The merged manifest isn't in the project.
- **Expected, not confirmed:**
  - INTERNET
  - BILLING: a build step guarantees it. V
  - Location: `@capacitor/geolocation` is installed and location is used via the WebView; fine vs. approximate is NV.
  - VIBRATE (haptics)
- **Not in the code:** V. Contacts (typed in by hand), camera, microphone, notifications.
- **Photos:** V. A file picker (`lib/photo.ts`), which needs no permission.

## 17. Notifications / app lock
- **App lock:** V. None.
- **Notifications:** V. None (no plugin, no push service, no scheduled alerts).
- **Lock-screen text:** V. Nothing appears on the lock screen.

## 18. Age / target audience
- **App:** V. "Optional · 18+" on Dating & intimacy (`index.tsx:266`). There's no age gate.
- **Website Terms:** V. "for adults 18+" (`terms.tsx:35`).
- **Privacy Policy:** V. "not intended for anyone under 13" (`privacy-policy.tsx:88`).
- **Play target audience:** NV. It's a Play Console setting.

## 19. Contact / URLs
- **hello@nextsoberhourapp.com:**
  - It's present in `terms.tsx:81`. V
  - It's not in the Privacy Policy, which points to the Support page. V
  - Whether the inbox works: NV.
- **www…/privacy-policy:** V. Returns 200, but its canonical tag still points to `visual-sober-guide.lovable.app/privacy-policy`.
- **Old Lovable URL:** V. Redirects (302) to the www page.
- **Bare `nextsoberhourapp.com`:** V. Doesn't connect (DNS pending).

## 20. Absolute claims
- **No selling:** NV as a legal claim. There's no code that transfers data for money. V
- **No renting:** NV, same basis.
- **No targeted advertising:** V that there's no ad code or ad tags. What hosting analytics collects: UP.
- **No third-party ad trackers:** V in our code and in the live page's tags. The hosting analytics script is not an ad tracker, but its full behavior: UP.

---

## Proposed Privacy Policy corrections (not applied, on hold)
1. Change the canonical URL to `https://www.nextsoberhourapp.com/privacy-policy`, and add the contact `hello@nextsoberhourapp.com`.
2. "We do not hold a copy" / "Never collected": add the anonymous timer records (fields as in section 7) and say there is no automatic deletion until retention is set.
3. "Anonymous counts of which screens are used": disclose the hosting's page-visit analytics and error reporting by category, plus whatever their retention turns out to be once verified.
4. AI section: list the actual inputs sent:
   - triggers
   - faith tradition and reading style
   - `cause`
   - liked/rejected
   - mood
   - the confidence goal and intimacy focus
   - Guide messages, sent as typed
   
   Name the AI processor (the Lovable AI Gateway, which uses Google Gemini). Say that the gateway keeps request records. Retention: per provider terms (pending).
5. Location: replace "approximate location" with **precise location**, sent through our server to Google Maps Platform for that search. Results are kept on the phone for up to 1 hour.
6. Listen: name ElevenLabs. Mention the browser audio cache (up to 24 hours, or none if that fix is approved).
7. Add Google Play billing: our server checks the purchase with Google and stores no token or account information. Only the Plus status is saved on the phone.
8. Stripe: keep the current wording (it's accurate).
9. Erase everything: say what it does **not** remove (server timer records, provider logs, browser audio cache, any Android backup, the Google Play subscription). Remove "deleting the app also removes them" until Android backup is verified.
10. Children / age: settle the conflict between "under 13" and the Terms' "18+".
11. Remove "notes" from the "Stays on this phone" list, since no notes feature exists.
12. Keep the "no selling/renting/advertising" lines only after legal review (section 20).
