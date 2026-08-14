# Speed up image and audio loading

The app currently ships ~3.6 MB of full-size JPEGs (most 1024x768, several over 150 KB) that are displayed in cards only ~200-400 px wide on mobile. Voice audio is fetched fresh from the TTS endpoint on each line. Both can be cut down substantially without changing any design or behavior.

## What will change

### Images
- Convert every asset to modern formats at build time (AVIF/WebP) and serve responsive sizes, so a 400 px card downloads a ~20-40 KB file instead of a ~120 KB JPEG. Expect roughly 70-85% less image bytes.
- Generate the right size per use: card thumbnails, list rows, and avatars get small variants; only full-bleed heroes get a large one.
- Preload just the homepage hero so the first screen paints fast, and keep everything below the fold lazy.
- Add explicit width/height (aspect ratio) to images so the layout stops shifting while pictures arrive, and use a blurred low-res placeholder that fades into the real photo.
- Mark the first one or two above-the-fold images as eager/high priority instead of lazy (lazy on a hero delays it).

### Audio / voice
- Cache generated speech in the browser so repeated lines (intros, prompts, replayed replies) play instantly instead of re-hitting the TTS API.
- Add short server-side caching headers on the voice endpoint so identical text is not regenerated.
- Load audio only on demand: nothing is fetched until autoplay is on or the user presses play, and requests for stale text are cancelled when the user moves on.

### App shell
- Move the per-route image imports so each screen only downloads its own pictures; today shared modules pull in many images at once for screens that do not show them.
- Defer non-critical route code so the first screen boots with less JavaScript.

## Technical notes

- Add `vite-imagetools` and import assets with `?w=...&format=avif;webp&as=picture`, wrapped in a small `<Picture>` component (source set + `<img>` fallback) reused by `PhotoCard`, `IconTile`, `ImageRow`, and route heroes.
- Re-encode the oversized originals (`outside.jpg`, `home/*.jpg` over 120 KB) at quality ~72 as the base source.
- `src/lib/profile.ts` and `src/lib/drinks.ts` currently static-import 10+ images used across the whole app; switch these to lazy per-route image maps so unrelated routes don't pull them.
- Homepage hero gets `fetchpriority="high"` plus a `head().links` preload entry in `src/routes/index.tsx`; all other images keep `loading="lazy" decoding="async"`.
- `src/lib/voice.ts`: keep an in-memory + `sessionStorage` blob-URL cache keyed by voice id + text hash, abort in-flight requests on text change, and stop prefetching when muted.
- `src/routes/api/voice.ts`: add `Cache-Control: public, max-age=86400, immutable` on successful responses.

## Out of scope

No visual redesign, no copy changes, no changes to AI behavior, spiritual flow, or navigation.
