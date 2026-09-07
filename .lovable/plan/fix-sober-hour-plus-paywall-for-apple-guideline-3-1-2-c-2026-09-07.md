# Fix Sober Hour Plus paywall for Apple Guideline 3.1.2(c)

## Problem
Apple rejected the paywall because the free-trial message is more visually
prominent than the actual billed subscription amount.

## Scope
`src/routes/plus.tsx` only. No changes to prices, product IDs, navigation, branding,
Android workflow, purchase logic, or any other screen.

## Changes

1. **Plan cards** — billed price becomes the largest, boldest text in each card:
   - Monthly: `$7.99` large with `/month` beside it
   - Yearly: `$49` large with `/year` beside it
   - "Save 48%" stays on Yearly but smaller than the price

2. **Trial text demoted** — remove "7 days free" from the large hero overlay next to
   the crown icon. Trial language only appears as small secondary text.

3. **Per-plan terms** — small secondary text under the billed price in each card:
   - Yearly: "7 days free, then $49/year. Auto-renews until canceled."
   - Monthly: "$7.99/month. Auto-renews until canceled."

   No trial is advertised for Monthly, since no Monthly introductory offer is
   configured in App Store Connect.

4. **Main button** — "Start free trial" changes to "Continue".

5. **Fine print below the button** — reflects the selected plan:
   - Yearly selected: "7 days free, then $49/year. Auto-renews until canceled."
   - Monthly selected: "$7.99/month. Auto-renews until canceled."

   The existing Terms of Use link stays.

## What stays the same
- $7.99 monthly / $49 yearly prices
- plans array structure, hero image, feature list, disclaimer
- Terms link, purchase behavior, and the rest of the app
