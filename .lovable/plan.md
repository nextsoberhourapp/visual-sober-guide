# Release 3 — /pick empty-state hotfix (Preview only)

## Problem (confirmed in code)
In `src/routes/pick.tsx`, when every eligible idea in a group (e.g. "Step outside" = `outside`, "Be around people" = `social`) has been skipped and AI is off or returned nothing, the screen shows only "Pick a different kind of thing for this hour." The "Try one of these instead" heading always renders, even when every other group is also used up, so it can appear empty.

## What the person will see instead
A card, same as I NEED HELP NOW:
- Heading: "Let's try another way."
- Line: "No activity ideas fit right now. You still have options."
- "Start a breathing timer · {N} min" -> existing timer, Box breathing, chosen minutes
- "Talk to someone" -> Support
- "Call 988" -> same tel:988 link
- "Choose another kind of activity" -> the existing activity-group page (`/activities`)
- "Show ideas I skipped before" -> only when tapped; shows this group's skipped ideas for this visit only

"Try one of these instead" shows only when at least one other group still has an idea; otherwise it is hidden entirely.

## Rules kept
- Saved skips never erased or changed.
- Skipped ideas brought back still obey time limit, seated (active-only), retired, scenic-drive and car rules (same rankedFor/fitsBuiltIn path with only `rejected` emptied).
- After "Show ideas I skipped before", the deck is built-in only so a late AI answer can't replace the card being read.
- AI consent, START THIS, photos, first-photo priority and 1.5 s consent delay unchanged. Wording/order of normal ideas unchanged.

## Files
- `src/routes/pick.tsx` — fallback card, `showSkipped` state (reset when group changes), hide empty "Try one of these instead".
- Wording defined directly in `pick.tsx` (no import from `MomentResult.tsx`, which stays unchanged).
- New `src/__tests__/pick-empty.test.tsx`.

## Tests
1. `outside` fully skipped, AI off -> fallback card, no dead line.
2. `social` fully skipped, AI off -> fallback card.
3. All groups exhausted -> no "Try one of these instead" heading.
4. Button destinations: breathing timer search params, /support, tel:988, /activities.
5. "Show ideas I skipped before" shows an idea; saved `rejected` list identical after.
6. Brought-back ideas respect 5-min limit and seated rule.
7. Late AI answer doesn't replace the card in skipped mode.
8. /pick wording matches I NEED HELP NOW wording exactly.
9. Normal (not exhausted) path unchanged; existing pick-speed tests still pass.
Measure /pick initial JavaScript size (production build, before vs after) and report the actual difference.
Then full suite, type check, screenshots phone 412x915 and website 1280x800, Light/Dark.

## Samsung test steps (after you publish)
Open Find me something to do -> Step outside -> tap SOMETHING DIFFERENT until ideas run out -> confirm the "Let's try another way." card and try each button. Repeat with Be around people.

No publish, merge, or Android build.
