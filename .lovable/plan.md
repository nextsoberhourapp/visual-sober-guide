# Faith & Quiet slowness — diagnosis and Speed Pass 2 options

Read-only diagnosis. No code changed, nothing published.

## Short answer

The slowness is **after the AI call starts, not before it**. The code, photos and taps are fast. The wait is the AI reply itself: **11 to 18 seconds** per Faith request in the last hour. During that whole time the screen shows only a placeholder, even though a ready-made deck of verified faith cards is already on the phone.

## Exact loading sequence (current code)

```text
tap Faith & Quiet
 1. /faith route chunk + faith.jpg header photo (eager, 113 KB)     ~fast
 2. SpiritualFlow chunk (lazy, ~59 KB raw / ~16 KB gzip)            one extra round trip
    - includes faith-fallbacks -> scriptures, secular-fallbacks,
      secular-quotes (client copies used for the built-in deck)
    - 27 photo imports are URLs only; photos load when shown
 3. profile read from the phone (useEffect) -> tradition screen      instant
 4. tap tradition -> intent screen                                   instant, no network
 5. tap intent -> AI query starts immediately (enabled: ready && intent)
    - consent "yes": request goes out right away
    - consent unanswered: drawer chunk (~21 KB gzip) loads, sheet waits for a tap
 6. server: generateAdventures -> scriptures/secular-quotes imported
    server-side -> Gemini (gemini-3.6-flash, structured output, 5 cards)
 7. placeholder skeleton ("This only takes a few seconds") shown the
    WHOLE time, because the built-in deck only appears when
    !ai.isFetching (SpiritualFlow.tsx line ~310)
 8. AI reply arrives -> card + photo render
```

No hidden timers or artificial delays were found in this path.

## Top causes, with evidence

1. **AI reply time (main cause, ~90%+ of the wait).** AI service logs for Faith requests today: 18.3 s, 13.0 s, 16.1 s, 14.1 s, 14.3 s, 11.0 s. Each reply is 2,400 to 3,700 output words-pieces ("tokens") for 5 short cards, which is very large. That points to the prompt asking for 5 full cards with steps, quotes and planAhead, plus the model's internal "thinking" counted as output. This is provider time, but the size of what we ask for is ours to control (`src/lib/adventures.functions.ts`).
2. **Built-in deck is hidden while the AI works.** `usingFallback = !ai.isFetching && aiItems.length === 0` (`src/components/SpiritualFlow.tsx`). The verified faith cards (`faithFallbackCards`) are already computed in memory but never shown until the AI fails or finishes. So the person stares at a placeholder for 11–18 s for no reason.
3. **Occasional duplicate requests (minor, needs confirmation).** Logs show pairs one second apart (19:59:18 and 19:59:19, both later cancelled; 02:15:45 and 02:15:47). Likely a re-render or a quick double-tap changing the query key (for example `moment` or reading style set right after intent). Each pair doubles cost but not visible wait. Not yet reproduced.

Not causes: the scripture/quote data is not a meaningful client cost (it rides in the already-lazy SpiritualFlow chunk, ~16 KB gzip total); the server loads its own copy only after the request arrives. Route -> SpiritualFlow is one lazy hop, then no further client hop before the AI call (except the consent drawer for first-time users only).

## Speed Pass 2 options, smallest first

1. **Show the built-in faith card instantly, swap in the AI deck when it arrives.** Change only the `usingFallback` condition so the verified built-in deck displays while the AI is working, with a small "Finding more ideas…" note. Consent, payload, and privacy unchanged: built-in cards are already allowed for everyone. Risk: the card may change under the person's thumb — so only swap if they are still on the first card; otherwise append the AI cards after. File: `src/components/SpiritualFlow.tsx`. Expected: first real card in under 1 s instead of 11–18 s.
2. **Ask the AI for less.** In the faith/secular branch only: 3 cards instead of 5, and turn off model thinking for this request if the gateway supports it. Wording rules and verified-quote matching stay the same. File: `src/lib/adventures.functions.ts`. Expected: roughly halve the AI time. Measure with the same AI service logs before/after.
3. **Confirm and stop duplicate requests.** Reproduce in the browser, then (if confirmed) keep the query key from changing in the first second after intent is picked. File: `src/components/SpiritualFlow.tsx`.

Not recommended: preloading or starting the AI before consent or before the intent tap (would send data the person hasn't chosen to send), caching AI results on the phone (removed for privacy), or changing providers.

## Preserved in every option

AI consent and the sheet, dismiss behavior, zero saved AI results, Delete Everything, verified-quotes-only rule, no drinks in faith, voice, Maps, billing.

## How to measure before/after

- Time from intent tap to first visible card (browser script, production build, phone size).
- AI service duration and output size per Faith request.
- Count of AI requests per intent tap (should be 1).
