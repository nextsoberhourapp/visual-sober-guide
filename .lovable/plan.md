# Privacy Policy + Google Play Data Safety — read-only audit (Oct 18, 2026)

Nothing was edited, published, deployed or built. Approving this changes nothing.

Rechecked today: 72/72 tests pass (VERIFIED, run today). AI consent stored only as `yes`/`no`, anything else = unanswered, and AI runs only on `yes` (VERIFIED, `src/lib/ai-consent.ts` lines 20, 62). Voice route caps text at 2,500 characters and sends no-store headers (VERIFIED, `src/routes/api/voice.ts`). AI calls: 9 callers across 4 server files, all through one gateway helper (VERIFIED, today's search).

## 1. Current Privacy Policy location/status
- Full policy: `/privacy-policy`. Short summary: `/privacy`, linked from Home and the You tab. `/privacy-policy` is not linked inside the app (VERIFIED).
- URL written in the page and in ANDROID.md: `https://visual-sober-guide.lovable.app/privacy-policy`. The primary domain is `www.nextsoberhourapp.com` (VERIFIED). The URL entered in Play Console is NOT IN THIS PROJECT — OWNER MUST CHECK.
- "Last updated: August 26, 2026". That date is before the AI consent, Android billing and Guide changes (VERIFIED).
- Contact: the policy says "use the Support page". Terms say `hello@nextsoberhourapp.com`. These conflict (VERIFIED). Whether that inbox receives mail is NOT IN THIS PROJECT — OWNER MUST CHECK.
- No sections on security, user rights, retention periods or provider names (VERIFIED).

## 2. Actual outbound data inventory
| Data | Screen | Type | Goes to | Gated by AI consent |
|---|---|---|---|---|
| Moment place, urge, alcohol nearby, support tone, triggers | Moment, Game Plan | FIXED-CHOICE (checked on server) | Lovable AI Gateway → model provider | Yes |
| Energy, body, time, budget, social, mobility, interests, triggers | Pick, Blueprint, Animals, Confidence | FIXED-CHOICE | AI Gateway | Yes |
| Faith tradition, intent, reading style, moment | Faith & Quiet | FIXED-CHOICE (religious belief) | AI Gateway | Yes |
| Confidence goal | Dating & Confidence | FIXED-CHOICE | AI Gateway | Yes |
| Guide typed messages (last 3 turns) | Guide | FREE-TEXT; emails/phone numbers removed, names not removed | AI Gateway | Yes |
| Read-aloud card text (up to 2,500 characters) | Listen buttons | App text (Guide replies can echo user text) | ElevenLabs via our server | No |
| Exact GPS latitude/longitude + search word | Find nearby | Precise location | Google Places via our server | No (tap only) |
| Timer message, activity name, minutes, random session ID, finished/next step | Hour timer, Win | App-generated | Our database (`message_events`), kept | No |
| Purchase token | Plus (Android) | Billing ID | Our server → Google Play Developer API | No |
| Tester code | Beta screen | Typed code | Our database | No |
| Device IP address / browser request | Every load | Automatic | Hosting, Google Fonts | No |
| Card payment | Founding Supporter | Entered on Stripe | Stripe (leaves app) | No |
| Call / Text / Share | You, contacts | Handled by phone | Phone's own apps | No |

Name, photo, contacts and saved spots never leave the device in code (VERIFIED).

## 3. Privacy Policy inaccuracies or omissions
1. "Activity ideas: your short choices (time, energy, alone or with people)" — omits urge level, alcohol nearby, place, triggers, faith tradition, and Guide typed text (VERIFIED omission).
2. "Never your name, photo or contacts" — true for automatic data. Guide text can still contain names someone types; only emails/phones are removed (VERIFIED).
3. No mention of the AI on/off choice or that AI is off until the person chooses it (VERIFIED omission).
4. "approximate location" — code sends exact coordinates (VERIFIED inaccurate). "not saved" — true for our server; Google's retention NOT VERIFIED.
5. "anonymous counts of which screens are used… not tied to you" — server actually stores message text, activity name, minutes and a random session ID per timer, with no deletion (VERIFIED partly inaccurate). These are two inaccurate lines you previously chose to leave as they are.
6. "Erase everything… the app starts clean" — wipes device only; timer records on the server stay (VERIFIED).
7. Providers not named: Lovable AI Gateway / model provider, ElevenLabs, Google Maps Platform, Google Play, Google Fonts (VERIFIED omission). Stripe is named.
8. Payments section names only Stripe; Android Plus via Google Play and iOS via App Store are missing (VERIFIED omission).
9. "No account and no password" — true for users. Tester codes and the owner sign-in exist but are not user accounts (VERIFIED).
10. Contact conflict and old last-updated date (see section 1).

## 4. Google Play Data Safety recommended candidate mapping
Candidates only. Final answers need the owner and provider documentation.
- Location → Precise location: Collected (passes through server), not shared beyond processor, ephemeral candidate, purpose App functionality. Optional.
- Health and fitness → Health info: Collected (urge, alcohol nearby, triggers sent to AI). Ephemeral candidate, processed by service provider, App functionality. Optional (AI consent).
- Personal info → Religious or philosophical beliefs: Collected (faith tradition). Same as above.
- Messages → Other in-app messages, or App activity → Other user-generated content: Guide typed text. Optional.
- App activity → App interactions: Collected and stored (timer events), purpose Analytics. Not optional today.
- Financial info → Purchase history: Collected (Play purchase token verified server-side). Required for Plus only.
- Device or other IDs: random timer session ID is per-timer, not a device ID — likely not required; NOT VERIFIED as Google interprets it.
- Encrypted in transit: Yes (all HTTPS) — VERIFIED in code.
- Deletion request: device data yes; server timer data has no deletion path — VERIFIED.

## 5. Third-party provider matrix
| Provider | Receives | Role | Retention / training |
|---|---|---|---|
| Lovable AI Gateway (+ underlying model, e.g. Google) | AI fields, Guide text | Processor | NOT VERIFIED |
| ElevenLabs | Read-aloud text | Processor | NOT VERIFIED |
| Google Maps Platform (Places) | Coordinates, search word | Processor | NOT VERIFIED |
| Google Play Developer API | Purchase token | Billing | NOT VERIFIED |
| Lovable Cloud (database, hosting) | Timer events, tester codes, IP in logs | Processor | NOT VERIFIED |
| Google Fonts | IP, browser info | Font host | NOT VERIFIED |
| Stripe | Card/billing on Stripe page | Independent | Stripe policy |
| Apple App Store (iOS) | Purchase | Billing | NOT IN THIS PROJECT — OWNER MUST CHECK |

## 6. Delete Everything / retention findings
- Removes every `nsh.*` key on the device, including AI consent; tested (VERIFIED).
- Does not delete `message_events` rows on the server; no retention limit exists (VERIFIED).
- Voice audio: no-store headers; replay copy in memory only until the app closes (VERIFIED).
- Provider-side retention: NOT VERIFIED.

## 7. No-selling / no-ads verification
- No ad SDKs, ad IDs or tracking/analytics libraries found in code (VERIFIED).
- No code sends data to a buyer or broker (VERIFIED). Contracts and provider data use: NOT IN THIS PROJECT — OWNER MUST CHECK.

## 8. Age-policy findings
- Policy: "not intended for anyone under 13" (VERIFIED). No age check in the app (VERIFIED).
- An alcohol-recovery app is a poor fit for under-18s; the Play target-age answer is NOT IN THIS PROJECT — OWNER MUST CHECK. Terms page age wording not confirmed.

## 9. Exact items requiring provider documentation
1. Lovable AI Gateway: which model provider, retention, training use, logging of prompts.
2. ElevenLabs: retention of submitted text/audio, training use.
3. Google Maps Platform: retention of coordinates/queries.
4. Lovable Cloud hosting: request/IP log retention.
5. Google Fonts: IP logging.
6. Google Play: purchase data handling (for the Data Safety form).

## 10. Exact Privacy Policy sections requiring revision
- "Leaves the phone only when you tap" — full AI field list, Guide text, consent choice, exact location, ElevenLabs, timer events (which happen without a tap).
- "Never collected" — the anonymous-counts line.
- "Payments" — add Google Play and App Store.
- "Erase everything" — say server timer records are not deleted, or add a deletion path.
- New: provider names, retention, security, contact (one address), user rights.
- "Changes" — new last-updated date. Canonical URL to the primary domain.

## 11. Exact Google Play Data Safety items that may require revision
Location (precise), Health info, Religious beliefs, In-app messages/user content, App interactions, Purchase history, data-deletion answer, optional-vs-required per type, and the Privacy Policy URL. Current Play Console answers are NOT IN THIS PROJECT — OWNER MUST CHECK.

## 12. Blockers before publishing
- Policy text understates what AI receives (urge, alcohol nearby, faith, Guide text) and says location is approximate. Publishing the privacy code without fixing this keeps the policy inaccurate.
- Data Safety must declare health, religious belief, precise location and app interactions, or Play may reject or flag the app.
- Server timer records are not covered by Delete Everything and have no retention limit.
- Provider retention (section 9) is unknown, so no "deleted immediately" claims can be made yet.
- Contact address conflict.
