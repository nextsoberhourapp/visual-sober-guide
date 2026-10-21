# Performance audit (read-only) and first speed pass

No code changed, nothing published, no package changes. Everything below comes from reading the current code. Items marked "needs measurement" were not timed.

## 1. App startup
- **Loaded right away:** the root layout, the bottom menu (4 links, already set to preload when tapped or hovered), the styles, two Google font families, and the home screen.
- **Root startup work (`__root.tsx`):** one effect after first paint. It removes the old saved AI results (one storage call), re-checks beta access (skipped unless the person is a tester, and limited to once every 30 minutes), and loads saved spots and the place-ID list on demand. None of this holds up the first paint.
- **Loaded only when needed:** read-aloud button, disclaimer sheet, the check-in result card, the faith flow, Capacitor plugins (location, share, haptics) and the in-app purchase plugin. The sign-in client is loaded inside `start.ts` only when a protected call needs it.
- **Loaded up front that may not be needed:** the home screen brings in 18 photos at once. They're only fetched as they come close to the screen (the photo cards use lazy loading), but they still add to the home screen's code. The font stylesheet is a separate request to Google that blocks display (`display=swap` limits the impact).

## 2. Screen changes
- **Already split:** `/moment`'s result card (plus warming it up early), and `/faith`'s faith flow.
- **Not split, and big:** `animals` (655 lines), `nearby` (621), `game-plan` (563), `pick` (511), `confidence` (503), `profile` (472), `blueprint` (398). Each screen gets its own chunk automatically, so this only matters the first time each one opens.
- **Data shared by many screens:** `activity-images.ts` (669 lines, 18 photo imports), `scriptures.ts` (674) and `secular-quotes.ts` (347) are loaded right away by `pick`, `confidence`, `blueprint`, `companion`, `mocktails` and `MomentResult`. On the server they already load on demand.
- **Extra work while on screen:** `pick`, `nearby` and `moment` have 9 effects between them. Some depend on the whole profile object, so they re-run whenever any profile field changes (needs measurement to see how much it costs).

## 3. Images
- 5.3 MB of original photos in total. The biggest: `outside.jpg` 178 KB (1024x1024), `faith/trail.jpg` 158 KB, `celebrate.jpg` 149 KB, and the home screen photos at about 115-126 KB (1024x768).
- When the app is built, every photo is resized to WebP at 480 px wide (heroes 900 px, logo 96 px). Photos shown on cards are already sized close to how they appear, not much larger.
- The home screen's main photo is preloaded and loads first. Cards in `visual.tsx`, `MomentResult`, `pick`, `nearby`, `animals` and `support` load only as they come near the screen.
- Better compression would make little difference on the phone, since what gets delivered is already small WebP. Changing to AVIF would help only a little. **Image quality left unchanged, as you asked.**

## 4. Network
- **On startup:** the page, the scripts, the fonts (Google), the beta check (testers only, at most every 30 minutes). No AI, Maps, voice or analytics requests.
- **When changing screens:** a screen's code chunk loads the first time it opens. Data only loads when that screen asks for it.
- **After tapping a feature:**
  - **AI:** one request per screen, only after consent is "yes". Results are kept in memory for 30 minutes, or 5 for faith, so returning reuses them.
  - **Maps:** one search after the person taps USE MY LOCATION, plus photo requests made on the server. Nothing is reused, on purpose.
  - **Voice:** one POST to `/api/voice` for each piece of text. The same text isn't fetched twice at the same time, and the audio stays in memory until Delete Everything.
  - **Billing:** only on the Plus screen and the native purchase screen.
  - **Analytics:** only on `win`, `hour` and `admin`.
- **No duplicate requests on startup were found in the code.** Not checked yet: whether an AI request waits for something earlier, like consent or the profile loading, when it could start sooner (needs measurement).

## 5. AI wait experience
- AI doesn't block the screen from showing. Screens show placeholder cards or loading text while waiting. `/moment` is the only one that warms up its result code before the person finishes the check-in.
- The servers use `generateText`, so the whole answer arrives at once. Showing it word by word would mean changing every AI server action and how screens read results. **Not part of this first pass.**
- Code can be loaded ahead of time without sending any data. That's possible for `pick`, `animals`, `confidence` and `blueprint` once their result parts are split out.
- Most of the wait is the AI service itself. App-side delay is probably small, but it needs measuring.

## 6. Maps (privacy kept)
- Already in place: max 12 results, a set result limit per screen, Blueprint without photos, far scenic places dropped before photos load.
- **Safe on the app side:** warm up the Nearby screen's code when the person taps FIND A PLACE/VIEW NEAR ME, and keep space reserved for result cards so they don't jump. Nothing is saved and no freshness rule changes.

## 7. Cached data and screen updates
- Defaults: data counts as fresh for 5 minutes, kept for 60, and isn't re-fetched when you come back to the app or reconnect. AI keys use `aiStaleTime(...)`, and Maps uses no caching at all.
- The only refresh is in `AiChoiceSheet` after a consent choice, which is correct.
- Some request keys include the whole sanitized payload. Fine, but if it's rebuilt on every screen update it should be built once and reused, so it doesn't trigger extra updates (needs measurement).

## 8. Voice
- The read-aloud button loads only when needed. `voice.ts` itself is small. Getting audio takes one step (POST, then audio back). Clips the person hasn't asked for aren't fetched ahead. Nothing loads in the wrong order.

## 9. Bundle
- Framework code is already split into separate chunks (react, router, query, icons).
- Biggest shared modules: `activity-images`, `scriptures`, `secular-quotes`, `drinks` (308), `ai-payload` (533, needed by the browser for allowlists).
- Candidates to load later: the AI result parts of `pick` and `animals`, the `scriptures` data in the browser (`SpiritualFlow` is already loaded on demand).

---

## A. Verified performance bottlenecks
1. The home screen bundles 18 photo imports. They're fetched lazily, but they add to the home screen's code and to the up-front list of files.
2. `pick`, `animals`, `confidence` and `blueprint` show their AI result sections from the same first chunk. Only `/moment` loads its result part on demand.
3. Large text data (`scriptures`, `secular-quotes`, `activity-images`) loads with any screen that uses even a small part of it.
4. AI replies arrive all at once (no streaming), so the wait equals the AI service's full response time.
5. Fonts come from a separate Google site, which adds connection setup on a cold start.

## B. Likely bottlenecks that need runtime measurement
- Effects that depend on the whole profile on `pick`, `nearby` and `moment`, and how often they re-run.
- Whether the AI request on each screen waits for loading to finish when it could start sooner.
- How long Google's photo requests take inside a Maps search.
- How slow the native Android/iOS app is to start up.

## C. Top 5 low-risk speed wins
| # | Change | Impact | Risk | Privacy risk |
|---|---|---|---|---|
| 1 | Split the AI result parts of `pick`, `animals`, `confidence`, `blueprint` (same pattern as `/moment`) | High | Low | None |
| 2 | Warm up the next screen's code when its buttons are tapped (FIND A PLACE/VIEW NEAR ME, home cards set to `preload="intent"`) | Medium | Very low | None; code only, no data |
| 3 | Load `scriptures` and `secular-quotes` only when a faith or quote view first appears | Medium | Low | None |
| 4 | Build AI request keys and payloads once and reuse them; change profile-wide effects to depend on single values | Low-Med | Low | None; payloads unchanged |
| 5 | Preload the Google font file used on the first screen | Low-Med | Very low | None |

## D. Do not touch
- Saving AI results on the phone again, or keeping AI results longer in memory.
- Maps `staleTime 0`, `gcTime 0`, `refetchOnMount "always"`; saving places beyond IDs; asking for location without a tap; loosening scenic distance limits.
- Starting AI before consent is "yes", or sending anything early before the person submits.
- The order of Delete Everything steps, and the voice cache-clearing behaviour.
- The Google Play server check for Android Plus, and the separate iOS purchase path.
- Switching AI, voice or Maps providers; streaming changes to AI wording or what's sent.

## E. Exact files for the first speed pass (items 1-3, 5)
- `src/routes/pick.tsx`, `src/routes/animals.tsx`, `src/routes/confidence.tsx`, `src/routes/blueprint.tsx`: load the result parts on demand.
- New: `src/components/PickResults.tsx`, `src/components/AnimalsResults.tsx`, `src/components/ConfidenceResults.tsx`, `src/components/BlueprintResults.tsx`.
- `src/routes/index.tsx`: add `preload="intent"` to the home cards' links.
- `src/components/visual.tsx`: let `PhotoCard` and `ListCard` pass `preload` through.
- `src/components/MomentResult.tsx`: load the scripture and quote data on demand.
- `src/routes/__root.tsx`: preload the font file.
- Tests: rerun the full suite. Add one test checking that the lazy-loaded parts still respect consent, with no AI request before "yes".

Check afterwards: phone-sized run on slow 4G against a production build. Measure before and after for the first screen and for each of the 4 screens, and confirm the AI, Maps, voice, Delete Everything and billing tests still pass.
