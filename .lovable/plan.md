# Batch E follow-up: alcohol icons, leftover cues, teal-card safety, testing

Preview only. No publishing, merging or image changes. fix/android-location-permission-launch3 untouched.

## Batch E report
- Ended on commit **36885cd**. Tests: 601/601 passed, type check clean.
- Files changed (29 + archived plan): tests activity-photo, batch-c2, batch-e-pictures (new), drink-favorites, library; components MomentResult, visual; lib activity-images, activity-photo, calm-card (new), dedupe-photos (new), drinks, library/game-plan, library/shared; routes activities, animals, blueprint, confidence, flex, game-plan, gameday, hour, index, mocktails, pick, plans, profile, progress, triggers.

## 1. Alcohol icons (whole-app search done)
| Screen | Choice | Now | Proposed |
|---|---|---|---|
| Game Plan | Sports bar | Beer | Tv (game on a screen) |
| Game Plan | Everyone is drinking | Beer | Users |
| I NEED HELP NOW | Restaurant or bar | Wine | Utensils |
| I NEED HELP NOW | Yes, it is right here | Wine | Hand (calm pause; nothing alarming on crisis screens) |
| Myself | Want a drink | Wine | Waves (urge) |

No other Beer/Wine/Martini/cigarette/pill/syringe/cannabis icons found. CupSoda (soda cup, used for Drink ideas on Home, Profile, Blueprint, Plans, Game Day, Drink Ideas) is not an alcohol cue — keep, flag for your review.
Only the icon changes: labels, saved values (e.g. "at a sports bar", "yes, it is right here", "Craving"), categories and what each choice does stay identical.

## 2. Alcohol-cue photos after Batch E
- **workdinner.jpg**: confirmed not referenced anywhere — not shown.
- **wedding.jpg, mocktails-home.jpg, gameday-home.jpg**: not referenced — not shown.
- **gameday.jpg** (src/lib/activity-images.ts) and **mocktails.jpg** (src/lib/library/shared.ts): still imported but never used — not shown. Fix: remove the two unused imports (no picture change).
- No confirmed-cue photo is still displayed, so no swap needed.
- **Flag for you:** rooftop.jpg on Dating (two places on the Confidence/Dating screen, alt text "alcohol-free drinks"); leave.jpg on I need to leave and Support. I will list exactly what is in each glass for your decision; no change unless you say so.

## 3. CALM_CARD ("") handling — check every caller
Covered by the shared Pic component (empty picture → teal card + icon, never an empty img): Drink Ideas (4 spots), drink favorites.
To verify and fix where a raw img could get "": PhotoCard, ImageRow, AltPicks, Pick, MomentResult, Blueprint (idea cards line 172/275 and header img), Hour timer (two header imgs + suggestion cards), Game Plan sports bar card, Game Day, Triggers, Activities, Animals, Flex, Progress.
- Saved Plans: picker drops "" and falls back to the Blueprint notebook, so no empty picture; plans saved before Batch E store no images, so they recompute safely. Plan drink lookup returns "" for unknown names → must go through Pic.
- Old favorites: resolved by stable ID; unknown → "" → Pic teal card.
Fix: any spot that renders a raw img for a possibly-empty picture switches to Pic. No forced picture to avoid duplicates — teal card wins.

## 4. Visual safety checks (Preview, Samsung size 412x915, Light + Dark)
I NEED HELP NOW and every choice step, Game Plan, Triggers, Drink Ideas (Drink Trigger Mode on and off), Blueprint + a seeded pre-Batch-E saved plan, Hour timer. For each: screenshot, no broken images, teal cards show icon, text readable, Back/tabs/buttons work. Real Samsung device check still required.

## 5. Regression testing
- New test: each changed choice keeps its exact value and label, and its icon is not Beer/Wine; emergency flow (988/crisis links, I NEED HELP NOW times 15/30/60) unchanged.
- New test: no raw img in the listed screens can receive an empty picture (Pic renders teal card for "").
- Full test run + full type check; report pass count, any failures, any missing tests.

## Files expected to change
game-plan.tsx, moment.tsx, myself.tsx, activity-images.ts, library/shared.ts, visual.tsx and any screen found rendering a raw img for a possibly-empty picture, plus new tests.
- Final report: every changed file, test results, type check, screenshots.
