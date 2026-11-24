# Add the stadium walk photo to two halftime cards (Preview only)

Photo: Halftime_Stroll_Through_the_Stadium.png (1448 x 1086). Checked at full size: a man walking the stadium walkway, crowd and field to the side. The food counter sign is fully blurred with no readable text. No alcohol, bottles, cans, taps, brands or logos.

## Steps
1. Record the current version.
2. Shrink the photo evenly to a 1024 x 768 JPG (same 4:3 shape, nothing cut off, under 300 KB). No other edits.
3. Store it as src/assets/activities/halftime-lap.jpg.asset.json.
4. Game Plan card "Take a halftime lap" (gp-lap, src/routes/game-plan.tsx): change only its photo. The "Tailgate" choice keeps the outdoor photo.
5. Do → Game day idea "Walk at halftime" (gd-walk-break, src/lib/library/shared.ts): change only its photo. Other cards using the steps photo keep it.
6. Wording, times, order and IDs stay the same on both cards.
7. Tests: add one test that both cards use the new photo and the address ends in halftime-lap.jpg; update this card's entry in the built-in photo list. No other test is weakened.
8. Run tests and the type check. Check both cards at 412x915 and 1280x800 in Light and Dark. Show screenshots and tap-by-tap directions, then save. No publish, merge or Android build.
