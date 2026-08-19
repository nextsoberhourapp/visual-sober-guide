# Make the first tap happen faster on a slow phone

The check-in question itself is already instant. What's slow is the very first open of the app on a weak connection: the picture paints in about a quarter second, but nothing is tappable until roughly 2 seconds, because the phone must still download the app's shared code before buttons respond.

Nothing about the look, wording, flow, voice, AI, or navigation changes.

## What's making the first tap wait

- One shared code file carries the whole activity/profile system, including 10 photos attached to it, and almost every screen pulls it in — even screens that never show those photos.
- The shared button/toolbar file pulls in the voice system, so voice code downloads on screens with no Listen button.
- The app's core framework code all arrives in one large piece before anything is interactive.

## The fix

1. Separate the 10 activity photos out of the shared profile file into their own picture list, loaded only by screens that actually display them. Screens that only read settings (time, mood, name) stop downloading photos.
2. Make the Listen button load the voice engine only when it's shown, instead of as part of the shared button set.
3. Split the app's shared code into a few smaller pieces so the phone can fetch them side by side instead of waiting on one big file, and tell the browser to start fetching the next screen's piece early.
4. Confirm the server is sending compressed files (this alone can cut the download several times over) and fix it if it isn't.
5. Re-measure on a throttled phone connection and report real before/after numbers.

## Honest expectation

Steps 1-2 and 4 are safe, clear wins. Step 3 helps, but part of the 2 seconds is the framework itself, which can't be removed. Target is first tap responding in well under 1 second on slow 4G; if a piece of the delay turns out to be unavoidable, that gets reported rather than papered over.

## Test

On a phone-sized browser with slow-4G throttling and an empty cache: open the app cold, time until the first button reacts, walk the whole check-in through to a result, confirm the Listen button and result card still work, and confirm no console errors.

## Technical notes

- Move the static image imports out of `src/lib/profile.ts` into `src/lib/activity-images.ts`; `profile.ts` keeps types, defaults, ranking, and storage. Update `rankedFor` consumers (`MomentResult`, `pick`, `activities`, `blueprint`, etc.) to source images from the new module.
- `src/components/visual.tsx`: make `SpeakButton` load `@/lib/voice` through a lazy inner component so `visual.tsx` no longer statically pulls voice + profile at app shell level.
- Add `rollupOptions.output.manualChunks` in `vite.config.ts` to separate react/router/query vendor code from app code, keeping the entry chunk small.
- Verify Content-Encoding (gzip/brotli) on JS responses from the production build; add compression at the server layer only if missing.
- No changes to prompts, query keys, routes, styling, copy, or subscription logic.
