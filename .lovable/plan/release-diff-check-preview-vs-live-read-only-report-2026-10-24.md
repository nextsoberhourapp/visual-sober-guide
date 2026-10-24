# Release diff check: Preview vs live (read-only report)

No code was changed, built or published to produce this report.

## 1. Live baseline
- Last publish in the project history: commit `b742925`, "Published app and verified", Sun Oct 11 2026, 00:02 UTC. There are no later publish entries.
- Live check: the live site's main files don't contain the new owner-page check, the new library IDs (`o-jog-easy`, `m-pickup-game`), "Ride the wave", or the appearance control. This fits the Oct 11 baseline. It's only a partial check, because not every page's files could be fetched.

## 2. Preview (latest)
- Commit `34db8dd`, "Added owner IP preview check".
- Since live: 546 commits, 156 files changed (+12,388 / -1,051 lines), not counting plan files.

## 3. Unpublished changes, by group
**Content/library:** new built-in library under `src/lib/library/*` (shared 118, Dating & Confidence 15, Game Plan 19, Animals 20); retired IDs; active-only filter for seated users; wording fixes (seat-stay, photo-walk, ride-wave); triggers cleanup; celebration image; faith deck speed and photo priority; secular "Spiritual, not religious" path; scenic and destination-first handoff; `/moment` validation.

**Appearance:** Light/Dark/System control (`appearance.ts`, `AppearanceControl`, `__root.tsx`, `styles.css`).

**Security/rate limits:** shared fail-closed limiter (`rate-limit-core.ts`, `rate-limit.server.ts`) on AI, Voice and Maps; project-only origin list for Voice; 900-character voice cap and chunking; coordinate bounds.

**Owner/admin:** owner sign-in limited to 5 a minute and 20 a day per visitor, with no shared counter (`owner-signin.server.ts`, `beta.functions.ts`, `admin.tsx`).

**Analytics:** no new tracking. The existing timer-message counts and owner stats are unchanged.

**Maps/Voice/AI:** layered AI-consent sheet, loaded only when needed; consent/epoch/abort guards that drop late AI results; fixed-choice AI payloads; Maps location notice, caching, restore and attribution; voice route hardening.

**Privacy/policy:** no saved AI results (old cache purged); Delete Everything revokes consent first; Blueprint wording now says "your trusted person"; edits to the privacy and privacy-policy pages.

**Database/schema:** the `rate_limits` table and counter function, plus scheduled jobs (`drizzle/migrations/0000`, `0001`). The live site and Preview share one database, so these are **already live in the database**. Only the code that uses them is unpublished.

**Packages/config:** TanStack Router/Start and Lovable build config upgraded; `drizzle-orm`, `drizzle-kit` and `postgres` added.

**Temporary diagnostics:** the owner-only "Visitor address check" (`ipHeaderStatus`, `visitorHeaderCheck`, a line on `/admin`).

## 4. Already tested and approved in this thread
These were tested in Preview, and the suite now passes 396/396 with a clean type check:
- the library and wording changes, plus the banned-word tests
- appearance
- privacy Batch 1 and wipe
- AI consent/drawer
- faith speed
- S1–S3 rate limits
- the S4 owner limits
- the diagnostic

There was a phone-sized browser check, but not on a real device.

## 5. Still open / release gates
- **Visitor address check (not done):** confirm the trusted visitor address arrives on Preview, the live/custom domain and Android. The Preview reading hasn't been received yet.
- **Real Android device check:** includes System appearance mode, skip/like, Game Plan answers and destination buttons.
- **Earlier "Fits 5 min" flag:** a card was flagged on a 60-minute profile.
- **Clinical/content review:** includes backup AI-failure cards that still use craving/urge/shots wording, and "science" copy that makes body-effect claims.
- **Provider spending caps and settings:** AI, ElevenLabs and Google (Maps key limits). These must be checked in each provider's own dashboard.
- **Security items from the deep scan:** no CSP or frame protection; detailed errors on unexpected failures; dependency advisories; Guide redaction is best-effort only; no server-side consent check.
- **Owner password:** confirm it is long and random.
- **Package upgrades:** not tested on a published build or on Android.

## 6. Would Publish deploy everything together?
Yes. Publish deploys the current Preview snapshot, which includes every change above in one release.

## 7. Can only the diagnostic be published?
Not safely from this project. Lovable publishes the whole current version. There's no option to publish just some files. The only ways to ship just the diagnostic involve risky history or branch changes, not a normal Publish. One option to consider: the diagnostic only matters once the rest is ready. Run it after the other gates pass, as part of a full release candidate, then check the custom domain and Android right after publishing.

## Recommendation
**DO NOT PUBLISH CURRENT PREVIEW YET.**
