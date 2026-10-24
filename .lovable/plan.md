# Read-only audit: speed and analytics (Oct 24, 2026)

Nothing was edited, built or published. Approving this changes nothing; any build needs a separate go-ahead.

## A) Performance

**1. Recent work.** The last real speed work was the August passes (per-screen photos, smaller WebP images, split framework code, lazy heavy screens) and the Oct 21 pass (AI choice drawer loads only when opened). Everything since — idea library, wording, appearance, rate limits — was content/security. The library grew the idea list from 2.6 KB to 5.7 KB compressed.

**2. Likely bottlenecks (current code)**
- Google Fonts: two families, 7 weights, loaded from a third party in the page head (`__root.tsx`). This delays text on slow phones and is an outside request.
- Home screen imports 18 photos (`index.tsx` plus shared layout). They are small WebPs and lazy below the fold, but still the largest first-load payload.
- AI screens still wait on a live AI reply after the person says yes; built-in cards show first on Faith only.
- Framework code (React + router) is a fixed cost that can't be removed.

**3. Bundle sizes.** No build output exists right now (not rebuilt, per your rule). Last measured on Oct 23, compressed: main startup ~83.7 KB, all app code ~364.5 KB; Confidence 5.2, Animals 6.4, Game Plan 4.8 KB.

**4. Lazy vs eager**
| Item | Status |
|---|---|
| Photos | Per-screen, WebP, right-sized; home hero preloaded; rest lazy |
| Maps/Places | Only on a tap; no map library loaded |
| AI | Only after consent and a tap; drawer lazy |
| Fonts | Eager, third-party |
| Screens | Each screen its own chunk; Moment result and Faith flow lazy |
| Voice | Loads only where the Listen button shows |

**5. Rate-limit latency.** Only on paid calls (AI, voice, Places): adds a short database check before the provider (a few tens of ms, capped at 2 s timeout). Ordinary browsing, built-in ideas and the timer are not touched.

**6. Smallest safe improvements (priority order)**
1. Self-host the two fonts and trim to the weights actually used (faster text, one less outside request, privacy gain).
2. Show the built-in card first on the other AI screens, like Faith.
3. Re-measure bundle and first tap on slow 4G after the next approved build.

## B) Analytics

**1. What exists.** Only `message_events` (timer messages): message text, activity title, minutes, random per-timer id, finished yes/no, next tap. Shown on `/admin` as "Message analytics · last 30 days". Nothing else: no page views, referrers, UTM, screen use, trigger or activity-category counts, conversion. `beta_testers` / `beta_settings` hold access codes only. `rate_limits` holds hashed counters, not analytics.

**2. What looks "gone".** Nothing was removed. Traffic numbers were never in the app; they exist only in Lovable's built-in project analytics (visitors, top pages, referrers). The 30-day cleanup plan for timer records was planned but not switched on. Triggers are saved only on the phone and never sent.

**3. Related tables/functions:** `message_events`, `logMessageShown`, `logMessageOutcome`, `getMessageStats` (owner-only). No others.

**4. Proposed aggregate events (first-party, no trackers)**
One table `usage_daily` storing counts only: `day date, event text, key text, count int`, primary key (day, event, key). No user id, no IP, no session id. One server function to increment, behind the existing rate limiter.

| Event | Key (fixed list only) |
|---|---|
| visit | source category: direct, search, social, referral, utm:<allowlisted campaign> |
| screen | screen name from the fixed screen list |
| trigger_category | one of the fixed trigger categories |
| activity_category | built-in category (Quiet, Outside, Move, ...) |
| timer | started / finished, by minutes bucket (5/15/30/60) |
| ai_consent | yes / no (count only) |
| beta | code entered valid / invalid |
| plus | paywall viewed / purchase verified (if billing code already reports it) |

**5. Triggers**
- Safe: daily count per fixed category; count of "Not sure".
- Do not collect: free text, combinations per person, trigger + time + place, anything linked across days, Guide text, names, contacts, stories, location.

**6. Retention.** Daily counts kept 13 months; drop rare keys (count under 5) from the dashboard. No persistent user identifiers. (Timer-record 30-day cleanup is already active — see Fact check 2.)

**7. Feasible?** Yes, with the existing database and server functions. No Google Analytics, Meta Pixel or cookies. Lovable's built-in analytics already covers raw traffic and referrers.

**8. Review before publish (not legal advice)**
- Privacy policy and in-app privacy text must list these counts.
- Google Play Data safety and Apple privacy labels: declare "app interactions / analytics, not linked to user".
- Michigan has no general consumer privacy law in force as of this review; check FTC Health Breach Notification Rule, Washington My Health My Data and similar health-data laws for out-of-state users; trigger categories could be health-related.

**9. Dashboard (admin)**
Visits per day and by source; top screens; trigger categories ranked; activity categories ranked; timers started vs finished; AI yes rate; beta code success; Plus funnel if available. Last 30 days and 12 months.

## Verdict
Speed: no regressions found; font self-hosting is the main safe win. Analytics: feasible as first-party daily counts only; needs your approval, one database change and a privacy-text update.

Correction to section B2 above: the timer-record cleanup is active, not just planned.

## Fact check (Oct 24, 03:15 UTC)

**1. Lovable analytics: on.** Recording live-site visits. Oct 17-24: 7 visits, 9 page views. Pages: / 5, /privacy-policy 2, /guide 1. Source: all Direct. Devices: 6 desktop, 1 mobile. Country: US 5, Unknown 2. It's built into hosting, with no tracking code in the app. The owner sees it in the project's Analytics view. The project files don't show exactly what it collects (for example cookies or IP handling). Check that in Lovable's documentation or settings.

**2. Timer-record cleanup: active.** A daily database job, `message-events-30d-retention`, runs at 02:00 UTC: `DELETE FROM public.message_events WHERE shown_at < now() - interval '30 days'`. Last run Oct 24 at 02:00: succeeded. Now: 65 records, oldest Sep 29, none older than 30 days. One database serves both Preview and the live site. The Oct 18 retention plan was carried out later, so the earlier "verified" notes were right and the audit above was wrong.

**3. Owner sign-in (S4): still open.** It uses one owner password stored as a secret. The check is constant-time, and success sets an 8-hour secure, http-only cookie. There's no lockout and no rate limit: the shared limiter covers only AI, voice and Places, not the owner sign-in.
