# Make the timer celebrate itself when it hits 0:00

Today the celebration screen only appears if you tap "I made it". The countdown on the active-hour screen just runs to 0:00 and sits there. This makes the finish automatic, adds a short chime, and matches the three next-step buttons you asked for.

## What changes

**When any timer reaches 0:00 (5, 10, 15, 20, 30 or 60 min):**
- A short upbeat chime plays once — unless voice/sound is muted in the existing settings.
- The app moves straight to the existing celebration screen (confetti, "You did it", the minutes protected, the running total).
- The win is logged once, same as today, so the proof page stays accurate.

**Message:** the celebration keeps its rotating praise line plus "You did it. You protected this moment." When the finished activity has a title, the headline names it (already supported).

**Buttons on the celebration screen** become exactly:
- KEEP GOING (start another moment)
- SOMETHING DIFFERENT (fresh, different kind of activity)
- I'M GOOD FOR NOW (home)

Nothing else on the timer, its design, navigation, AI, voice, profile, subscription or safety features changes.

## Technical notes

- `src/routes/hour.tsx`: when `left` reaches 0, clear the interval, play the chime, and `navigate({ to: "/win", search: { m } , replace: true })`. Guard with a ref so it fires once. The manual "I made it" link stays.
- Chime: generated in-browser with a tiny WebAudio helper (two short bell tones) — no audio file, no licensing question. It checks the saved profile's mute flag (`muted` in the voice/profile store) and does nothing when muted or when the browser blocks audio.
- `src/routes/win.tsx`: relabel the three existing buttons; "SOMETHING DIFFERENT" points at the same different-activity path used elsewhere. Add the "You did it. You protected this moment." line above the praise text.
- Verification: run the timer flow in a headless browser with a shortened duration to confirm auto-navigation and that all three buttons route correctly.
