# Plan: Declutter homepage and replace hero image

## Goal
Make the homepage feel simpler and more direct by removing the duplicate "Sober flex" card and updating the "I want to drink right now" hero image to show a person thinking/contemplating in a moment of temptation.

## Changes

1. **Remove duplicate "Sober flex" card**
   - File: `src/routes/index.tsx`
   - Remove the `PhotoCard` with `to="/flex"` from the "Scenarios for right now" `MoreOptions` grid.
   - Keep the "Sober flex" card under the "Your story" section, since that is its natural home.
   - No other cards, sections, or navigation change.

2. **Replace hero image**
   - Generate a new `src/assets/home/hero-home.jpg`.
   - Visual brief: a single adult in a real-life moment of contemplation — hand on chin, looking away, soft warm light, hopeful but honest mood. No alcohol, no drinks, no party scene. Diverse, modern, adult, clean composition.
   - The existing hero container and text overlay stay exactly the same.

3. **Verify**
   - Load the homepage preview and confirm:
     - Only one "Sober flex" card remains.
     - The new hero image shows a thinking/contemplating person.
     - The page feels less cluttered and all remaining cards still link correctly.
