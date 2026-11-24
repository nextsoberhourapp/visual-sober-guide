# Show his face in the "Long walk with music" small tile

## What changes
In the small "Or try" pictures, the "Long walk with music" photo will slide down so it shows the top of the picture. His face and earbud will be in view instead of being cut off at the top. Every other small picture and the big card stay exactly as they are.

## Technical details
- `src/components/visual.tsx`, in `AltPicks`: on the `Pic`, add `object-[50%_15%]` only when `it.id === "m-walk-hour"`. This works the same way as the existing trivia-night line in `pick.tsx`.
- Add one test in `batch-e-pictures.test.ts` that reads `visual.tsx` and checks that the m-walk-hour line is there.
- Run the full tests and a type check. Check the small tile at 412x915 and 1280x800 in Light and Dark, and check that the big card looks the same as before. Show screenshots and tap-by-tap directions.
- Preview only. No publish, no merge and no Android build.
