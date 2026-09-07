# Fix Sober Hour Plus paywall for Apple Guideline 3.1.2(c)

## Problem
Apple rejected the screen: the free-trial message ("7 days free") is more visually
prominent than the actual billed subscription amount.

## Scope
`src/routes/plus.tsx` only. No changes to prices, product IDs, navigation, branding,
Android workflow, or any other screen.

## Changes

1. **Plan cards (hero of the pricing section)** — billed price becomes the largest,
   boldest text on the screen:
   - Monthly: `$7.99` large, with `/month` beside it
   - Yearly: `$49` large, with `/year` beside it
   - "Save 48%" note on Yearly stays but smaller than the price (small badge/text)

2. **Trial text demoted** — remove "7 days free" as the prominent hero line
   (currently large, next to the crown icon in the hero image overlay). It moves into
   small secondary text inside each plan card.

3. **Per-plan trial terms** (secondary, smaller text under the billed price):
   - Yearly: "7 days free, then $49/year. Auto-renews until canceled."
   - Monthly: "7 days free, then $7.99/month. Auto-renews until canceled."

   Both plans are shown with the 7-day trial because the app currently advertises
   "7 days free" for Plus on this screen and App Store Connect trial eligibility
   cannot be read from code — if App Store Connect is later configured differently,
   this copy is updated to match.

4. **Main button** — change "Start free trial" to "Continue".

5. **Trial fine print below the button** — adjust the cancel-anytime line to include
   the trial-then-billed terms so the screen states them plainly, e.g.:
   "7 days free, then your plan price. Auto-renews until canceled."

## What stays the same
- Prices ($7.99 / $49), plans array structure, hero image, feature list, disclaimer,
  links to Terms, and the rest of the app.
