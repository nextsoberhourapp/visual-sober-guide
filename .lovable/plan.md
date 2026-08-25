# Faster loading, same app

Performance only. No design, copy, navigation, AI, voice, Maps, profile, subscription or safety changes.

## What I found

- **Big images.** `src/assets` is 6.8 MB of originals. `rooftop.jpg` alone is 1.55 MB and `outside.jpg` 191 KB. Build-time WebP resizing is already on, but the oversized originals still slow the build and any full-size use.
- **Every screen ships all its pictures at once.** The homepage statically imports ~20 photos, so the phone downloads pictures far below the fold before the first buttons respond.
- **Heavy screens ship in the first load.** Only `/moment` splits its result view today. `animals` (626 lines), `game-plan` (562), `nearby` (510), `confidence` (488), `pick` (459) and `SpiritualFlow` (690) are all part of the up-front bundle.
- **Loading text is inconsistent.** Six screens each show their own wording; some AI screens show nothing for the first moment.

## The fix

1. **Show the page first.** Split the AI/Maps result section of `pick`, `animals`, `nearby`, `game-plan`, `blueprint` and `confidence` so the buttons and choices paint immediately and the result part loads behind them — exactly the pattern already proven on `/moment`.
2. **Load pictures only when they are close to being seen.** First image on a screen loads eagerly; everything below the fold stays lazy with reserved space so nothing jumps. Off-screen photo sets load on demand instead of at page open.
3. **Shrink the oversized originals** (`rooftop.jpg`, `outside.jpg`, and anything above ~120 KB) so both build output and any full-size render get smaller. Same pictures, same crops.
4. **Prefetch the next screen quietly** when a user hovers or taps a link, so the following page is usually already there.
5. **One loading message, only when needed.** Standardise on the centered "Finding something great for you…" message, shown only after about 1 second of waiting and removed the moment the page is usable. No new page, no new animation.
6. **Caching stays as-is where it is already correct** (query defaults, persisted results, voice cache); I will re-check for any remaining duplicate request on the six screens above and route it through the existing cache.

## Test before reporting back

Automated mobile run (390x844) against a production build with slow-4G throttling and an empty cache:

- cold open of each main page: time to first paint and to the first button actually responding
- reopen and back/forward on each page: confirm no repeat requests
- start an activity and load personalised recommendations end to end
- confirm AI, voice, Maps, profile, subscription and safety features all still work, and the console is clean

I will report measured before/after numbers per page rather than a general claim.

## Technical notes

- Route-level `React.lazy` for the result branches of the six heavy routes, each behind `<Suspense fallback={<LoadingMessage />}>`; move their route-only image imports into the lazy child.
- Standardise `LoadingMessage` default copy to "Finding something great for you…" and add a ~1s delay before it appears so fast loads never flash it.
- Re-encode `rooftop.jpg` and `outside.jpg` at the existing quality; `vite-imagetools` widths in `vite.config.ts` stay unchanged.
- Add `loading="lazy" decoding="async"` plus width/height to below-the-fold images; keep the homepage hero eager and preloaded.
- Add `preload="intent"` to the main navigation links.
- No changes to prompts, query keys, server functions, styling or copy outside the single loading line.
