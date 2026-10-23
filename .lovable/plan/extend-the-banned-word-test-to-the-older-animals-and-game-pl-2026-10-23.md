# Extend the banned-word test to the older Animals and Game Plan cards

## What's covered today
The banned-word test covers the main idea list and the new library lists. The older built-in cards are not covered:
- **Game Plan:** the 4 original plays (gp-order, gp-lap, gp-text, gp-hot-takes). Each has a title, a "why" line and three steps.
- **Animals:** the 10 original cards (5 at home, 5 out). Each has a title and a caption.

These cards live inside the page files and are not shared with the rest of the app.

## Approach
- No changes to the page code or the wording.
- In `src/__tests__/library.test.ts`, the test reads the two page files as text (the test file already does this elsewhere). It pulls out the quoted text from those card lists only: titles, captions, "why" lines and steps.
- The same whole-word banned-word check runs on that text.
- A guard also checks that 4 Game Plan plays and 10 Animals cards were found, so the test can't quietly pass on nothing.
- Answer choices are not checked, because they are not activity cards. One of them is the "Sports bar" place option.

## Afterward
- Run the full test suite.
- Report any hits. If there is a real hit, stop and report it rather than reword it, because you asked to approve wording first.
- Report the final test count.

Preview only, nothing is published. No changes to AI, Maps, billing, privacy, storage, timer logging, native files, packages or the database.
