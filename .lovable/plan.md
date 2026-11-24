# /pick blank screen: what your recording shows, and the fix

## What the recording shows (8.5 s, Samsung, Chrome, Dark mode, live website)

```text
0.0–1.0 s  Home. You tap "Find me something to do".
1.0 s      Page opens, but the big card is an empty dark box (no photo yet).
1.5–3.5 s  "AI ideas & Guide" panel slides up and dims the whole page.
~3.5 s     You tap a choice; the panel closes. Photo now showing.
3.5–6.0 s  "Finding your adventure" badge still on the card.
6.0 s+     Page settled.
```

So the "blank screen" is really two things back to back: the photo is late (empty dark card), then the AI panel darkens everything. The page itself arrives fast (about 1 s, matching my earlier test). The live website is an older version than Preview (it still shows "More options" and "Start voice guide").

## Fix (Preview only)

1. **First card photo shows right away.** On /pick, the first big card's photo loads first (high priority, not lazy), and the very first card skips its fade-in. Swapping to a new card still animates as today.
2. **AI panel code only loads when the panel opens.** Follows the existing project rule; about 20 KB less on the first open.
3. **AI panel waits until the first card is fully on screen** (photo loaded, or at most 1.5 s), then slides up as today. Same wording, same two buttons, same rules, and no AI request is sent before the person chooses. Only *when* it appears changes. This one needs your OK.

Not changed: which ideas show, their order, the AI choice rules and wording, crisis buttons, any other page.

## Checks

- Tests: first card photo loads first; panel code isn't loaded until it opens; no AI request is sent before a choice (existing consent tests must still pass).
- Full test run + type check.
- Re-measure on a slowed phone and at 1280x800, Light and Dark, with screenshots at 0.1 s / 0.5 s / 1 s / 2 s.

## Technical details

- `src/routes/pick.tsx`: pass `priority`/`fetchPriority="high"` + `loading="eager"` to the first card's `Pic`; drop `animate-card-swap` when `i === 0 && batch === 0` on first mount only.
- `AiChoiceHost` / `AiChoiceSheet`: confirm the vaul drawer is behind `React.lazy` and only imported when `sheetOpen` is true; fix whatever import pulls it in early.
- Panel delay: in `pick.tsx`, keep the AI query `enabled` gated until the first photo `onLoad` fires or a 1.5 s timer passes; `withAiConsent` and `ai-consent.ts` stay untouched.
