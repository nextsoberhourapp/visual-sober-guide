<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Android Plus unlocks only after server verification with the Google Play Developer API (src/lib/play-billing.*); iOS StoreKit code in src/lib/iap.ts stays separate. Why: the user chose a server check over device-only unlocking.
- No React Query result is persisted to storage (plain QueryClientProvider; legacy nsh.query-cache purged on open). Why: every saved query was AI output keyed by recovery choices.
- Delete Everything runs wipeSession(): revoke stored AI consent first, cancel + clear queries, clear voice cache, remove nsh.*, then reload. Why: guarantees no session state survives or re-persists.
- AI choice drawer (vaul) is lazy-loaded via AiChoiceDrawer only once sheetOpen is true; consent state/host logic stays in AiChoiceSheet + ai-consent, wording in src/lib/ai-choice-copy.ts (no import cycle). Why: most AI-screen visits never show the sheet, so ~21 KB gzip is skipped.
- Built-in ideas live in src/lib/library/* (stable IDs, retired IDs in retired.ts never reused); rankedFor() hides activeOnly ideas when profile.body is "seated". Why: one shared schema, safe content growth without a ranker refactor.
- Every paid provider call (AI, ElevenLabs voice, Google Places) and every owner sign-in attempt must pass the shared rate limiter (src/lib/rate-limit.server.ts) first; the limiter fails closed. Why: stops anonymous credit abuse and password guessing without accounts.
- AI-idea photo keywords in src/lib/activity-photo.ts match whole words on normalized text (lowercase, accents and punctuation stripped), so plural/-ing forms are listed explicitly. Why: substring matching gave wrong photos (e.g. 'skin' -> car, 'carpet' -> pet).
- Welcome + Help wording lives only in src/lib/help-copy.ts; Welcome shows once per app load on a main tab, and only "Don't show this again" saves nsh.welcome-hidden (legacy nsh.welcome-seen is removed on open); the ? button appears only on the four main tabs. Why: founder wants it every open unless opted out, and Android Back can never re-open it within a load.
- Paid screens wrap content in PlusRoute (src/components/PlusRoute.tsx): neutral placeholder until the live check resolves, never cached "plus" first; check error/timeout falls back to last confirmed status; free links open one screen via router state from src/lib/free-pass.ts. Why: founder-approved paid Explore design with offline safety and scoped free paths.
- Home reads Plus once via useHomePlusDisplay (src/lib/home-plus.ts): neutral until mounted and the first check resolves, then plus/free; nested cards get it through HomePlusContext. Why: no Plus or sales prompt ever flashes for the wrong person, and layout space stays reserved.
- Drink recipes are optional fields on Drink in src/lib/drinks.ts; mocktails renders them with its local DrinkRecipe, without migrating favorites or changing build/server/IDs. Why: catalog and custom recipes share a renderer while older saved drinks still work.
- TimerDrinkRecipe owns the session-only handoff and clears it on real route exit/pagehide, not temporary effect disconnections; /hour only passes its existing activity. Why: recipes stay independent of timing/analytics/access, survive Suspense reconnects and do not outlive the timer screen.
