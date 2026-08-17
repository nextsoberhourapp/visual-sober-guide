# Verify: add a second story, then delete one

A phone-sized browser check on Sober Stories. No code changes unless the check finds a bug.

## Steps

1. Open Sober Stories at 390x844 and add story #1 (photo A, name, one line).
2. Add story #2 with a different photo and a different name.
3. Confirm both cards show their own photo, name, quote and Listen button — no shared or duplicated image.
4. Delete story #1 (tap trash, then confirm "Sure?").
5. Reload the page and confirm only story #2 remains, with its photo and name intact.
6. Check the browser console for errors during the whole run.

## If something fails

Report exactly what broke (wrong photo, lost data after reload, delete removing the wrong card) and propose a targeted fix in `src/routes/stories.tsx` or `src/lib/stories.ts` before changing anything.
