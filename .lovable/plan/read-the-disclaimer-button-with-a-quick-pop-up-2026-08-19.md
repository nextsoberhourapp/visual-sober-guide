# "Read the disclaimer" button with a quick pop-up

Today the disclaimer is a text block at the bottom of home, You, Plus, companion, privacy and terms — people have to scroll to it. This adds a visible button that opens the same wording in a pop-up, so nobody leaves the screen they're on.

## The button

A small pill button: shield icon + "Read the disclaimer", in the quiet surface style already used elsewhere. Tapping it slides up a sheet from the bottom of the phone (full text, one "Got it" button, tap outside or swipe down to close). No navigation, no lost place in the flow.

## Where it appears

Placed high on the screen — near the top, not buried at the bottom:

- Home — under the header, next to the emergency strip
- The moment check-in (`/moment`) and "I can handle this" (`/myself`)
- AI companion — above the chat box
- Activity picks (`/pick`) and Blueprint
- Plus / subscription screen
- You tab, in the privacy block

The existing bottom disclaimer block stays on home, privacy, terms, You and Plus, so the full wording is still readable without tapping anything.

## Wording

The pop-up shows the exact same text as the current block, plus a link to the full Terms of use:

> Stopping suddenly can be dangerous for people with alcohol dependence. If you drink heavily every day, talk to a doctor first. In an emergency call 911 or 988. Next Sober Hour is support, not medical advice, therapy, or a crisis service.

The 911 / 988 numbers are tappable in the pop-up so someone in trouble can call straight from it.

## Technical notes

- New `DisclaimerButton` in `src/components/visual.tsx`, built on the existing shadcn `drawer` (bottom sheet on mobile) and reusing the current disclaimer copy so there is one source of wording.
- Purely presentational: no route changes, no backend, no changes to colors, fonts, logo, navigation or subscription logic.
