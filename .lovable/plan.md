# Moment results screen speed — investigation + fix options (PLAN ONLY)

Git HEAD recorded: 5355ae8. No files changed. pick.tsx and the Android location branch are not touched.

## Measurements
Not measured yet. No timings were taken in this turn, so none are reported. Step 1 of the approved work is to take them (412x915; Fast 4G and CPU 4x via Chromium throttling; AI ON and OFF; first and second visit) from the last question tap to: (a) the first title plus its correct action button usable, (b) the first photo visible on screen (screenshots at 0.1/0.5/1/2/3/5/8 s), (c) the AI answer arriving. Anything the tools can't simulate is reported as "Not measured". Real Samsung timings: Not measured.

## Confirmed code behavior (from reading src/components/MomentResult.tsx)
- A. Photo: the big card uses `<Pic src={current.image} className="h-64 ...">` with Pic's default `loading="lazy"` and no `fetchPriority`. Pic already supports `loading="eager"` and `fetchPriority="high"`. Photo file sizes: not yet checked.
- B. Card switch: `cards` = `[...AI cards, ...built-in cards]` once AI answers, otherwise built-in only. The index `i` stays 0, so when the AI answer arrives, card 1 changes by itself to a different idea and a different photo (the new photo then also loads lazily). This is confirmed in code. Whether it causes the 5-second gap is NOT yet verified.
- C. AI request: one `generateAdventures` call per batch, behind `withAiConsent`, `retry: false`, 30-minute stale time. A "Building your adventure" badge shows while fetching. Request duration: not measured.

## Experimentally verified causes
None yet. Each of A, B, C gets tested on its own: AI OFF isolates A; AI ON with screenshots before and after the answer shows B; network timing shows C.

## Fix options (each independent)
1. DEFAULT — first photo loads first (photo-loading only). Give the big card's Pic `loading="eager"` and `fetchPriority="high"`. Benefit: the photo starts downloading immediately instead of waiting for lazy checks. Risk: very low; same photo, same order. Files: MomentResult.tsx, new src/__tests__/moment-speed.test.ts. Test: the big card's image is eager and high priority; the built-in first card is unchanged.
2. OPTIONAL — warm the photo cache for AI cards (photo-loading only). When the AI answer arrives, start loading the new first card's photo before showing it. Benefit: shorter gray box after the switch. Risk: low; the switch timing may shift by the photo load time (capped at 1.5 s). Files: same two.
3. NEEDS YOUR EXPLICIT APPROVAL — card stability. Keep the card you're already looking at in place and add AI ideas behind it (or offer "New ideas ready"). This changes recommendation order, so it is NOT part of the default fix.

## Must stay unchanged
988 and all crisis/safety options, the questions and answers, AI consent rules, the Spiritual flow, START THIS / FIND A PLACE NEAR ME / FIND A VIEW NEAR ME / SOMETHING DIFFERENT / SURPRISE ME, car and scenic safety guards, every existing test.

## Phone test criteria (after any fix)
- AI OFF: first photo visible within 1 s of the last tap on Fast 4G phone emulation; title and correct action button usable at the same time.
- AI ON: no screenshot frame shows an empty gray card longer than 1 s; the photo downloads once per card.
- Samsung: tester sees a picture within about 1 s.
- Rollback if: any safety-guard button changes, any existing test fails, or photo time gets worse.

## Self-check
Code behavior: High confidence. Cause of the 5-second delay: Low until measured (B plus lazy photo is the leading suspect).
