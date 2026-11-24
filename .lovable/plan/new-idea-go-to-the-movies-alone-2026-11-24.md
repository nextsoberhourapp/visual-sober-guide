# New idea: "Go to the movies alone"

## The photo
- A man smiling in a theater seat with popcorn. No words, logos or alcohol.
- Cut to a wide shape, 1024×640 JPG (top and bottom trimmed a little, face and popcorn kept). You'll see it before anything changes.

## The new idea
- Title: **Go to the movies alone**
- First step: "Pick the showtime first, then go"
- 60 minutes (the longest time ideas use now), low energy, going out, solo, low cost.
- Shown in the Sit quiet section (Do → Sit quiet) with the other low-key solo ideas, added at the end of the list so no other idea moves.

## Changes
1. Upload the photo as `src/assets/activities/movies-alone.jpg.asset.json`.
2. `src/lib/library/shared.ts`: add this one idea (new id `q-movies-alone`) at the end of the quiet ideas.
3. Tests: raise the idea counts by one (118 → 119, 67 → 68) and add one test checking the photo is used only by this idea.

## Not changed
"Movie night with a friend" stays teal. "Start a film you've never seen" keeps its photo. The photo keyword rules, every other photo, wording, order, saved plans, favorites, settings and subscriptions stay the same.

## Check
Full test suite and type check. Screenshots of the big card and the small tile on phone and website, in Light and Dark mode. Preview only.
