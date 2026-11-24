# Batch F1 follow-up: No Plus status on Home

Start commit: **445503d**. Only these three files change, and no new files are added.

## Changes

1. **Home** (`src/routes/index.tsx`)
   - The Plus bar always says "Sober Hour Plus: see what's included" and links to /plus.
   - Remove every use of the shared Plus check, along with the "page has opened" step it needed.
   - The rest of the Home cleanup stays exactly as it is.

2. **You** (`src/routes/profile.tsx`)
   - Bring back the original Android-only Plus check, word for word as at bc37699.
   - The Go Plus button is hidden when Plus is on.
   - The Plan row shows "Plus" or "Free" again.
   - Go Plus stays near the top.
   - Remove every use of the shared Plus check.

3. **New test file** (`src/__tests__/home-cleanup.test.ts`)
   - Replace the two shared-Plus tests with:
     - Home's bar always reads "Sober Hour Plus: see what's included" and links to /plus.
     - Home and You never read the shared Plus check.
   - Keep all the other navigation tests, including the meetings link test.

`always-free.test.ts` and every other existing test stay unchanged.

## Checks

- The full test suite and the type check, confirming both always-free failures are fixed and no new failures appear.
- Screenshots of Home and You at 412 x 915 and 1280 x 800, in Light and Dark.
- Tap 15/30/60 and every crisis chip, Help, every Home link and each moved item (I can handle this, Triggers, Near me, Activities). Confirm the Explore labels are fully readable.
- The meetings path: Home → I can handle this → the 60-second check-in → "Your call" → Find a meeting, opening /support with "Meetings near you" showing.
- The Welcome and Help wording, read only. It was already read once and nothing mentioned More options, Start voice guide, the icon row or the trial card. I'll recheck it against the final Home.
- The report: start and end commit, files changed, test totals, type check, screenshots, and anything NOT VERIFIED.

This is Preview only. Nothing is published or merged, and fix/android-location-permission-launch3 is not touched.
