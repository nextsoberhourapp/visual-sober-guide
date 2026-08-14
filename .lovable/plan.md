# Plan: Combine repetitive "drink now" / "stay sober" entries

## Goal
Remove the duplicate "Help me stay sober" card on the homepage and keep a single, urgent "I want to drink right now" entry point.

## Changes
1. **Homepage (`src/routes/index.tsx`)**
   - Remove the "Help me stay sober" section and its `PhotoCard`.
   - Keep the existing hero section with the "I want to drink right now." headline and 15/30/60 minute buttons.
   - Shift the remaining content up so the page still flows cleanly after the removal.

2. **Urgent styling**
   - Add a red urgency cue to the primary action in the hero so it visually signals "I need help now."
   - Options to choose during implementation:
     - Red background on the active/default time button, or
     - Red accent ring/border on the hero card, or
     - Red "Start" call-to-action below the time buttons.
   - The final choice will be made with a quick preview check so it stays clean and adult, not alarming.

3. **No other changes**
   - All other homepage sections, images, routes, and functionality stay exactly as they are.
   - The `/hour` countdown behavior and time-switching logic remain untouched.

## Verification
- Load the homepage preview and confirm:
  - Only one entry point for "I want to drink right now" remains.
  - The red urgency cue is visible but not childish or cluttered.
  - All other cards and sections still render and link correctly.
