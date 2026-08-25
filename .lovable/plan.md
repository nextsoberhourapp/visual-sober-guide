# Founding Supporter page — exact copy + thank-you message

The page already exists at `/founding-supporter` (shareable direct link) and its button already goes to your Stripe link. This updates the wording to your exact copy and adds the after-payment thank-you message. Nothing else in the app changes.

## Changes (one file: `src/routes/founding-supporter.tsx`)

1. Replace the body copy with your exact text, in your order:
   - Headline: DON'T LOSE YOUR POWER FOR ONE TEMPTING HOUR.
   - "Help us build support for the moment someone needs it most."
   - "Next Sober Hour is being built for the person thinking:"
   - Quote block: "I want a drink right now. What do I do next?"
   - "You can help us bring this idea to more people."
   - "Become a $10 Founding Supporter"
   - "Your one-time $10 contribution helps support:"
   - "App Development • Safety Testing • Beta Testing • Launch"
   - OUR FIRST GOAL card: "1,000 Founding Supporters = $10,000 toward building and launching Next Sober Hour."
   - "Every supporter helps move the app one step closer to the person who may need it during one difficult hour."
   - "$10. One time. Help build the next sober hour."

2. Keep the single large button: BECOME A $10 FOUNDING SUPPORTER, still pointing at the existing Stripe payment link.

3. Add the after-payment message. The page reads a `thanks` link parameter: when someone returns to `/founding-supporter?thanks=1`, the page shows, in place of the button:
   "You're officially a Next Sober Hour Founding Supporter. Thank you for helping us build the next sober hour. Don't lose your power for one tempting hour."

4. Keep the small legal line at the bottom, unchanged:
   "This is not an investment or charitable donation. Supporters receive no equity, ownership, profit-sharing, or financial return."

5. Update the page's share/preview title and description to match the new copy.

## One thing you'll need to do in Stripe

For the thank-you message to appear automatically after checkout, set the payment link's confirmation page to redirect to:
`https://visual-sober-guide.lovable.app/founding-supporter?thanks=1`

Until that's set, Stripe shows its own receipt page; the message can still be reached by that link.

## Not changing

- No other route, component, style, logo, color, font, or navigation.
- No new features, pop-ups, pricing plans, or dependencies.
