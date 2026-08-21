# Connect Founding Supporter button to Stripe payment link

## Goal
Wire the existing "BECOME A $10 FOUNDING SUPPORTER" button on `/founding-supporter` to the provided Stripe checkout URL.

## Changes

1. **Update the button click handler in `src/routes/founding-supporter.tsx`**
   - Replace the empty `onClick={() => {}}` on the `ActionButton`.
   - On tap, navigate the user to `https://buy.stripe.com/aFa00l9fC2Jg8xIdtH38400` in the same tab.

## Files touched
- `src/routes/founding-supporter.tsx`

## What is not touched
- Page design, wording, colors, layout, or flow.
- Existing subscriptions or payment systems.
- No new Stripe integration, checkout page, or backend route is created.
