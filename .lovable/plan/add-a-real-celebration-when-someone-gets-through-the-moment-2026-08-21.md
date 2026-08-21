# Add a real celebration when someone gets through the moment

Right now the only "I made it" action is a quiet link on the active-hour screen that drops you onto the progress page — no moment of praise. This adds a short, visual celebration you actually see and feel, every time you finish an activity or ride out an urge.

## The celebration screen

A new full-screen moment (`/win`) that appears right after finishing:

- Confetti burst plus a warm photo backdrop, a big animated headline ("YOU DID IT"), and one short line naming what they just protected ("You just stayed sober for the last 20 minutes")
- A rotating short praise line so it never feels canned, plus optional voice support reading it aloud (reuses the existing speak button)
- The running count of hours protected, gently animating up by one
- Three actions only: **DO ANOTHER**, **SEE MY PROOF**, **I'M GOOD FOR NOW** (home)
- Easy exit and back arrow, same as every other screen

No streaks, no day counts, no scoring — it stays about this one hour.

## Where it triggers

- Active adventure screen: "I made it" now goes to the celebration instead of straight to progress
- Check-in adventure result: after a started activity, finishing lands on the celebration
- "I can handle this" journey and the game-day / spiritual finishes get the same finish action so any completed moment gets celebrated

## Small honesty fix

The progress screen currently shows fixed example numbers. Finishing will now save each win locally (count and timestamp) and the progress page will show the user's real hours protected instead of placeholder values. Nothing leaves the device.

## Technical notes

- New route `src/routes/win.tsx`, with search params for minutes and an optional activity title so the headline can name it.
- Celebration visuals built with existing design tokens and a small CSS confetti keyframe added to `src/styles.css`; reuses `Screen`, `TopBar`, `ActionButton`, `SpeakButton`. Respects `prefers-reduced-motion`.
- `src/lib/profile.ts` gains `logWin()` and `loadWins()` writing to the same localStorage profile store used today; `src/routes/progress.tsx` reads from it.
- Existing image assets reused (`celebrate.jpg`, `progress.jpg`); no new palette, fonts, navigation, subscription, or AI changes.
