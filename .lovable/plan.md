# Timer-record retention wording correction (Preview only)

## Change
In `src/routes/privacy.tsx`, the Delete everything line currently ends with:
"It also can't reach the short timer records on our server; those are not removed right away, and an automatic daily cleanup deletes them once they are 30 days old."

Replace that ending so the line reads:
"In the You tab, tap Delete everything on this device. It removes the information Next Sober Hour saved on this phone. It doesn't remove other apps' data or anything else on your phone. It also can't reach the short timer records on our server. A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup."

Also align the Timer line ("... Deleted after 30 days.") to end with: "Removed by a daily cleanup after 30 days."

## Kept unchanged
- You screen title "Your privacy and choices" and body (`src/routes/profile.tsx`).
- Autoplay and Google Play purchase disclosures.

## Test
Extend `src/__tests__/privacy-wording.test.ts`: the privacy page contains the exact approved retention sentence pair, and no longer contains "once they are 30 days old".

## Checks
Full test suite and type check; report files and results. No publish.
