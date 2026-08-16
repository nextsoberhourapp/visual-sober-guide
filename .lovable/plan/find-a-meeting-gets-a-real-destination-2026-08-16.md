# "Find a meeting" gets a real destination

The full I-can-handle-this walk passes: mood → stakes → control check → five out options, no errors. The one weak link is "Find a meeting" — it opens the same generic Support screen as "Text / call someone", and Support has no meeting content anywhere on it. This adds real meeting content in both places you asked for: a meetings block on Support, and a meetings mode on the Near me screen.

## What changes

1. **Meetings block on Support**
   - New "Meetings near you" section on the Support screen, placed above "Get home safe".
   - Photo row with three one-tap options: in-person meetings near me (opens Near me in meetings mode), online meetings now, and a phone meeting line.
   - Linking to `/support?to=meetings` scrolls straight to that block, so arriving from "Find a meeting" lands on meeting content instead of the top of the page.

2. **Meetings mode on Near me**
   - `/nearby?k=meetings` searches for real local recovery meetings (AA, NA, SMART, church basements, community centers) instead of the usual fun-spots list.
   - Same three-card layout, same heart-to-save, same Directions / Call buttons that already work.
   - Header reads "Meetings near you" in that mode; everything else on the screen is unchanged.

3. **The out option points at both**
   - "Find a meeting" in the I-can-handle-this flow goes to `/support?to=meetings` — the meetings block, with the in-person card one tap away from real nearby results.

4. **Tone guardrail**
   - Meetings stay one option among five, never a push. Wording stays plain ("Meetings near you"), no program language, no "you should", and the app still never positions itself as replacing AA or therapy.

## Technical notes

- `src/routes/support.tsx`: add an optional `to` search param (validated, `"meetings"` only) and a meetings section with a ref + scroll-into-view effect.
- `src/routes/nearby.tsx`: extend the existing search validation with an optional `k=meetings`; when set, swap `pickQuery` for a meetings-specific query list and the section title. No change to the Places call shape, save logic, or card UI.
- `src/routes/myself.tsx`: change the "Find a meeting" `Row` target to `/support` with `search={{ to: "meetings" }}`.
- No new routes, no schema, no backend changes; existing images reused.
