# /pick hotfix — three code corrections (Preview only)

All in `src/routes/pick.tsx`, plus tests.

1. **SOMETHING DIFFERENT refreshes right away.** After `markRejected(current.id)`, reload the saved profile into screen state (`setProfile(loadProfile())`). The next card is chosen first, then found again by its ID in the refreshed deck, so the jump still lands on a "different lane" card. Once nothing is left, the "Let's try another way." card shows without reloading the page.
2. **Fallback shows even while AI is loading.** If there are no cards, show the fallback card instead of the loading line. When AI ideas arrive they fill the deck as they do today (unless "Show ideas I skipped before" is on). AI consent, the 1.5 s wait and the first-photo priority stay the same.
3. **Alternative groups filtered before the limit of three.** First keep only the groups that still have an idea that fits, then take three.

## Tests
- Interaction test (Playwright in Preview, plus a vitest check of the deck logic): starting from a fresh profile on "Step outside", tap SOMETHING DIFFERENT over and over until the fallback card shows, with no reload. Do the same for "Be around people".
- Source/logic tests: the empty deck shows the fallback, not loading; groups are filtered before `.slice(0, 3)`.
- Full suite, type check.

No publish, merge or Android build.
