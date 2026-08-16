# Make every page load fast

## What I found

The slowness is not an error — it's three real bottlenecks, confirmed by reading the code:

1. **Every page downloads almost every picture.** `src/lib/profile.ts` statically imports 10 photos and `src/lib/drinks.ts` 3 more. Those modules are imported app-wide, so opening any screen pulls images it never shows. The homepage alone imports 20 images, and `src/assets` is 3.7 MB of originals (`outside.jpg` 191 KB, `activities.jpg` 130 KB, `dogpark.jpg` 120 KB, plus a 1.2 MB `home/` folder).
2. **All images load at once, at full card size.** Nothing distinguishes an above-the-fold hero from a tile far down the page, so the browser competes with itself on the first paint.
3. **AI screens feel slow because they wait on a live AI call.** `pick`, `moment`, `game-plan`, `animals`, `nearby` each fire a request when the screen opens and show nothing useful until it returns; voice audio is requested on top of that.

## The fix

### Pictures
- Split the shared image lists out of `profile.ts` and `drinks.ts` into per-screen image maps so each screen only downloads its own photos.
- Re-encode the oversized originals so no source file is above ~120 KB before conversion.
- Load only what is visible: the first image on a screen loads eagerly at high priority, everything below the fold stays lazy with a reserved size so the layout stops jumping.
- Preload just the homepage hero.

### Screens
- Lazy-load the heavy screens (`animals`, `game-plan`, `moment`, `nearby`, `pick`, `mocktails`) so the first screen boots with far less code.

### AI + voice
- Show the existing skeleton card instantly on every AI screen instead of a blank wait, and keep the last result cached so going back is instant.
- Cache AI results per set of answers so re-entering a flow doesn't re-ask.
- Don't request voice audio until the screen is idle or the user presses play; cancel stale requests when they move on.

## Technical notes

- Move image imports out of `src/lib/profile.ts` / `src/lib/drinks.ts` into route-local modules; keep the data objects keyed by id and resolve images at the route.
- `vite-imagetools` is already wired in `vite.config.ts`; add width variants per usage (tile ~400, hero ~900) rather than one global width.
- Route-level `React.lazy` / dynamic route components for the 5 largest routes (`animals` 580, `game-plan` 554, `moment` 496, `nearby` 459, `pick` 440 lines).
- Give the AI `useQuery` calls a `staleTime` and stable query keys derived from the answer set; keep `placeholderData` so cards don't blank on refetch.
- Defer the `VoiceBar` autoplay effect behind `requestIdleCallback` and abort in-flight TTS on text change.

## Out of scope

No visual redesign, no copy changes, no changes to AI behavior, spiritual flow, or navigation.
