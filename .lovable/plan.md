# Calmer homepage: spacing and hierarchy

Keep every flow, link and card destination exactly as it is today. Only the visual rhythm of the homepage changes so the page reads as a few clear zones instead of one long wall of cards.

## What changes

1. **One loud thing on screen**
   - The red "I want to drink right now" hero stays the only high-urgency element: keeps the red ring and red 15-min button.
   - Everything below it drops to a quieter tone: no competing bright treatments, softer card shadows.

2. **Fewer visible sections at once**
   Today the page shows 11 stacked sections. Group them into 5 clear zones, with the extras tucked behind the existing "More options" disclosure (nothing removed, just collapsed by default):
   - Right now (emergency strip + hero)
   - In the moment (Before I go in, I need to leave; More options: I can handle this, Remind me later)
   - Scenarios (Game day, Triggers, Faith & quiet, Drink ideas; More options: Dating & confidence, Animal lovers)
   - Support & activity (Talk me through this, Start voice guide, Find me something to do, the 4 icon tiles; More options: Blueprint, Plan my evening, Plan my sober day)
   - Me (My profile, My progress, Sober flex, Real sober stories; More options: Find a meeting, Free trial)
   - App guide link and medical disclaimer stay at the bottom, quieter.

3. **Consistent spacing scale**
   - Section spacing standardised (one gap value between sections, one tighter gap inside a section) instead of the current mix.
   - Card grids all use the same gap; wide cards all use the same aspect ratio.

4. **Calmer typography**
   - Section headings become small uppercase muted labels so the card titles are the loudest text below the hero.
   - Captions trimmed where they repeat the title.

5. **Less image noise**
   - Full-width 16/9 photo cards reduced in number; the secondary ones become compact rows (image thumbnail + title) so the eye has resting space between big photos.

## Technical notes

- Edits limited to `src/routes/index.tsx` and small spacing/tone tweaks in `SectionTitle` / `PhotoCard` in `src/components/visual.tsx`.
- No route, target, image asset, or logic changes; all existing `to=` destinations preserved.
- Uses existing tokens in `src/styles.css`; no new colors.
