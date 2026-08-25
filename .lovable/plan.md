# Sharpen the Next Sober Hour voice (wording only)

Text-only pass. No pages, layout, colors, fonts, images, navigation, buttons, AI setup, voice, profiles, subscriptions, safety features, or disclaimers change. Only user-facing strings and page titles/descriptions get edited, and only where the new wording is clearly warmer, shorter, or more distinctive.

## Core line

Use "Forget forever. Just protect the next hour." in a few high-impact spots only:
- Home hero support line (under the existing "I want to drink right now." headline)
- Guide page intro line
- Plus page intro line

Everywhere else stays short and situational so the line doesn't get worn out.

## Screen-by-screen wording

Home
- Hero: keep the headline, add/replace the small support line with the core line.
- Section labels stay as-is ("In the moment", "Scenarios", "Support & activity", "Me") — they're already immediate and short.
- Footer guide row: "See what makes this different" style phrasing instead of the longer question, if it reads shorter.

This moment (/moment)
- Page title/description lean into discovery: "This Moment — What Do You Want To Do Next?" and a one-line description about giving the moment somewhere better to go.
- Keep every question and answer chip exactly as written (they're already short and non-clinical).

Picked for you (/pick)
- Title/description: "Your next sober adventure starts here." and "Not feeling that? Let's find something different."
- Keep the three-choice button labels and all logic untouched.

Do this instead (/activities)
- Hero overlay: "What sounds good right now?" in place of "Fill the hour."
- Keep "How long?" / "What sounds good?" section labels and every card.

Your hour (/hour)
- Keep the timer, the "Change time" control, and all buttons. Only the small caption and description text get the adventure tone ("See where this hour takes you").

Win (/win)
- Keep confetti and messages; adjust page title/description toward "One hour. One choice." rather than "stayed sober" phrasing.

Proof of the hour (/progress) and Sober flex (/flex)
- Remove the residual tracker flavor: page title "Proof of the Hour — Hours You Protected" (drops "Your Sober Progress"), description about hours you got through and proof to share. No streak or progress-tracking language.
- Flex keeps its share flow and copy structure; only the description line is tightened.

Guide (/guide) and Plus (/plus)
- Intro lines carry the core message; feature bullets stay identical.

Legal and safety text
- privacy.tsx, terms.tsx, MedicalDisclaimer, DisclaimerSheet, crisis/988 wording: untouched.

## Not touched

All AI prompt files, timer message library, activity data, profile logic, Stripe/subscription flow, beta access, analytics, and every component's structure and styling.

## Technical notes

Edits are limited to JSX text nodes and `head()` meta strings in: `src/routes/index.tsx`, `moment.tsx`, `pick.tsx`, `activities.tsx`, `hour.tsx`, `win.tsx`, `progress.tsx`, `flex.tsx`, `guide.tsx`, `plus.tsx`. No prop signatures, no component changes, no new files. Head metadata keeps unique title/description/og pairs per route.
