# Moment results screen speed — investigation + fix options (PLAN ONLY)

Git HEAD recorded: 5355ae8. No files changed. pick.tsx and the Android location branch are not touched.

## Measurements (taken 25 Nov 2026, Preview, headless Chromium)
Setup: phone 412x915, network slowed to Fast-4G-like (150 ms delay, 9 Mbps down, 1.5 Mbps up), CPU 4x slower. Answers: 15 min, Home alone, Mild, No, Boredom, Keep me distracted. Clock starts at the "Keep me distracted" tap. One run per case (no median).

| Case | Title visible | START THIS usable | Photo visible | AI answer | First card changes by itself? |
|---|---|---|---|---|---|
| AI OFF, 1st visit | 528 ms | 528 ms | 881 ms | none (off) | No |
| AI OFF, 2nd visit | 495 ms | 495 ms | 495 ms (cached) | none | No |
| AI ON, 1st visit | 588 ms | 588 ms | 765 ms | ~8,990 ms | YES, at ~9,070 ms |
| AI ON, 2nd visit | 466 ms | 466 ms | 466 ms (cached) | no AI answer seen in 15 s | No |

- AI ON 1st visit: "Walk at halftime" (halftime-lap.jpg) shows first; at ~9.07 s the card switches by itself to "Brew cold brew coffee" with a gray photo box for ~170 ms until its photo loads (9.24 s).
- First-card photo: halftime-lap.jpg, 114 KB, loaded `lazy`, priority `auto`, downloaded once, finished ~250–350 ms after the title appeared. The AI card's photo was ~16 KB.
- Title and button never waited for the photo: both appeared in the same frame, before the photo.

## Verified vs not verified
- Verified (Preview, emulated): the first card is readable and usable in ~0.5–0.6 s; its photo follows within ~0.35 s; with AI ON the visible card swaps to a different idea and photo when the AI answers (~9 s here).
- Not verified: real Samsung timings; the live site; real phone radio conditions; repeat runs/medians; why the AI ON 2nd visit (full page reload) showed no AI answer within 15 s. Whether a lazily loaded photo can stall for 5 s on a real phone: not reproduced.
- Most likely explanation of "no pictures for ~5 s" (inference, not proven): the slow AI answer plus the automatic card swap, which replaces the photo the person was looking at with a new one that then loads. Photo download alone was not slow here.

## Confirmed code behavior (from reading src/components/MomentResult.tsx)
- A. Photo: the big card uses `<Pic src={current.image} className="h-64 ...">` with Pic's default `loading="lazy"` and no `fetchPriority`. Pic already supports `loading="eager"` and `fetchPriority="high"`. Photo file sizes: not yet checked.
- B. Card switch: `cards` = `[...AI cards, ...built-in cards]` once AI answers, otherwise built-in only. The index `i` stays 0, so when the AI answer arrives, card 1 changes by itself to a different idea and a different photo (the new photo then also loads lazily). This is confirmed in code. Whether it causes the 5-second gap is NOT yet verified.
- C. AI request: one `generateAdventures` call per batch, behind `withAiConsent`, `retry: false`, 30-minute stale time. A "Building your adventure" badge shows while fetching. Request duration: not measured.

## Fix options (each independent)
1. DEFAULT — first photo loads first (photo-loading only). Give the big card's Pic `loading="eager"` and `fetchPriority="high"`. Benefit: the photo starts downloading immediately instead of waiting for lazy checks. Risk: very low; same photo, same order. Files: MomentResult.tsx, new src/__tests__/moment-speed.test.ts. Test: the big card's image is eager and high priority; the built-in first card is unchanged.
2. OPTIONAL — warm the photo cache for AI cards (photo-loading only). When the AI answer arrives, start loading the new first card's photo before showing it. Benefit: shorter gray box after the switch. Risk: low; the switch timing may shift by the photo load time (capped at 1.5 s). Files: same two.
3. NEEDS YOUR EXPLICIT APPROVAL — card stability. Keep the card you're already looking at in place and add AI ideas behind it (or offer "New ideas ready"). This changes recommendation order, so it is NOT part of the default fix.

## Must stay unchanged
988 and all crisis/safety options, the questions and answers, AI consent rules, the Spiritual flow, START THIS / FIND A PLACE NEAR ME / FIND A VIEW NEAR ME / SOMETHING DIFFERENT / SURPRISE ME, car and scenic safety guards, every existing test.

## Phone test criteria (after any fix)
- Title and correct action button appear without waiting for the photo (already true; must stay true).
- Photo appears as soon as the network allows; no fixed 1-second rule.
- AI ON: no screenshot frame shows an empty gray card longer than 1 s; the photo downloads once per card.
- Samsung: tester sees a picture within about 1 s.
- Rollback if: any safety-guard button changes, any existing test fails, or photo time gets worse.

## Self-check
Code behavior: High confidence. Measurements: Medium (emulated, one run each). Cause of the real 5-second delay: Medium-Low; the card swap is proven, the 5 s on Samsung is not reproduced. Smallest correction recommended: option 1 (eager, high-priority first photo); option 3 would address the swap but needs your approval.
