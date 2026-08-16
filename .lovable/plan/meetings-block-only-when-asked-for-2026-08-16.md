# Meetings block only when asked for

Support currently always shows the "Meetings near you" block. Make it conditional so the default Support screen stays short and action-first.

## Behavior

- Open Support normally (`/support`, tab bar, "Text / call someone"): no meetings block at all.
- Arrive from "I can handle this" → "Find a meeting" (`/support?to=meetings`): the block appears and the page scrolls to it, exactly as today.

## Technical

`src/routes/support.tsx`

- The route already reads `to` from search params. Wrap the meetings section (currently the `div` with `ref={meetingsRef}`) in `{to === "meetings" ? ( ... ) : null}`.
- Keep the existing scroll-into-view effect; it already retries until the ref exists, so it works when the block mounts on the same render.
- No changes to `src/routes/myself.tsx` or `src/routes/nearby.tsx` — the deep link and the meetings mode on Near me stay as they are.

## Verify

Load `/support` (no block, page ends at "Get home safe" actions), then walk I-can-handle-this → Find a meeting and confirm the block renders and scrolls into view.
