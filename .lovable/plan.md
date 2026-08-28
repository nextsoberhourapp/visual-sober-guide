# Tone pass: calm, grounded, empowering

Text only. No pages, layout, colors, fonts, images, buttons, navigation, AI logic, voice features, profiles, subscriptions, safety features, flow, database or functions change. Only user-facing strings get edited, and only where the deeper tone genuinely improves the line.

## The feeling to carry

"I am letting go of the life that made me want to escape, and I am building a life I want to be fully present for."

Expressed through short, natural lines about release, self-trust, peace, rebuilding, and choosing something different. Never preachy, never long, never a sermon on every screen.

## Where the tone gets applied

Timer encouragement (`src/lib/timer-messages.ts`)
- Keep the same number of messages, tags and rotation logic. Refresh a handful of the flatter lines into grounded ones, e.g. "Small step, big win." becomes something like "Small move. Real change." and "You picked something better for yourself." becomes a line about choosing the life you want to be present for. Lines that already land ("Stay with this moment.", "This one passes. Stay in the hour.") stay exactly as they are.

Win screen (`win.tsx`)
- Celebration stays celebratory; one supporting line leans into proof and self-trust rather than just "you did it."

Hours protected (`progress.tsx`)
- Supporting line reframes hours as evidence you can trust yourself. No streaks, no counting — that rule stands.

I can handle this (`myself.tsx`) and I need to leave (`leave.tsx`)
- Light touches only where the line reads mechanical. Every exit, safety step, disclaimer and crisis line stays untouched.

Faith & quiet (`faith.tsx`)
- Already the right place for spiritual language; only trim anything that reads instructional rather than peaceful.

Profile / You (`profile.tsx`) and Plus (`plus.tsx`)
- One or two captions gain a "building something you want to be present for" note. Pricing, trial, cancel and Founding Supporter copy stay verbatim.

Home (`index.tsx`)
- Hero headline, "Right now" label, minute buttons and every card title stay as they are. At most one caption gets warmer.

## Not touched

Crisis and 988 wording, medical disclaimer, privacy and terms text, Founding Supporter copy, Stripe wording, AI system prompts, activity data, all button labels, all navigation labels, and every route's structure.

## Technical notes

Edits are limited to string literals in `src/lib/timer-messages.ts` and JSX text plus `head()` meta strings in the routes named above. No prop or function signature changes, no new files. Each route keeps its unique title (<60 chars) and description (<160 chars) with its og pairs, and `src/__tests__/voice.test.ts` must still pass — new lines avoid every banned phrase and keep CTA length rules intact.
