# Batch F1: Home screen cleanup (revised plan, not built yet)

Start commit (actual HEAD): **bc37699**. No files changed.

## 1. Corrected counts (from `src/routes/index.tsx`)

Today, visible tappable items:
- Help (1)
- Uber, Lyft, Safe person, 988, disclaimer (5). Running total: 6
- 15 / 30 / 60 (3). Total: 9
- Before I go in, I need to leave (2). Total: 11
- More options #1 (1). Total: 12
- Game day, Triggers, Faith & quiet, Drink ideas (4). Total: 16
- More options #2 (1). Total: 17
- Talk me through this moment, Find me something to do, Start voice guide (3). Total: 20
- Activities, Near me, Safe ride, My people (4). Total: 24
- More options #3 (1). Total: 25
- My profile, My hours won, Sober flex, Real sober stories (4). Total: 29
- More options #4 (1). Total: 30
- Guide, Privacy, Terms (3). Total: **33 visible**
- The logo is not tappable.

Hidden behind the toggles: 1 + 2 + 1 + 3 = **7**. **Today's total is 40.** Your numbers are right. My first plan said 6 hidden, which was wrong.

Duplicate links (extra links to a page already linked, with 15/30/60 exempt):
- /support appears 4 times (Safe person, Safe ride, My people, Find a meeting), so 3 extra
- /companion: 1 extra
- /blueprint: 1 extra
- /confidence: 1 extra
- **Total: 6 extra.** Your number is right. My first plan said 7, which was wrong.

After: 9 + 1 + 3 + 3 + 6 + 1 + 4 + 3 = **30, all visible. 0 toggles, 0 duplicates.** The only page with more than one link is /moment, which is the exempt 15/30/60 set.

## 2. Home before and after

Before: see the count above.

After, top to bottom:
1. **Right now** (no change): Help, Uber, Lyft, Safe person, 988, disclaimer, I NEED HELP NOW with 15/30/60, all exactly as they are today.
2. **I can handle this** (/myself): the existing list card, now always visible.
3. **In the moment**: Before I go in, I need to leave, Triggers. These are the existing photo cards in a 2-across grid, with Triggers on its own row.
4. **Support**: Talk me through this moment and Find me something to do (the wide photo cards, unchanged), plus Near me (/nearby) as a list card.
5. **Explore**: a 3 x 2 grid of small photo tiles: Game day, Faith & quiet, Drink ideas / Dating & confidence, Animal lovers, Activities. Activities uses the existing activities photo. There's no sideways scrolling, and no tags, locks or prices.
6. **Plus bar**: one slim bar linking to /plus (wording in section 3).
7. **Me**: My hours won, My profile, Sober flex, Real sober stories. These are unchanged.
8. **Footer**: unchanged.

Explore tile size on a 412-wide phone: each tile is about 120 x 120 px with a one-line label at the bottom. Today's smallest Home tile is the icon tile, about 87 x 104 px. The new tiles are bigger in both directions. Labels use the same text size as today's photo cards.

## 3. Plus status: the same on Home and You, with no flashing

Both screens read the existing shared Plus check. They only read it and never change it. Each screen picks its label like this:
- **Plus is on**: "My Plus". You page: the Go Plus button is hidden, and the Plan row says "Plus".
- **Not Plus and still checking, or the screen hasn't finished opening**: a neutral label, "Sober Hour Plus: see what's included". You page: the Go Plus button stays hidden, and the Plan row says "Checking".
- **Not Plus and the check is done**: "Go Plus: see what's included". You page: Go Plus button shown, Plan row "Free".

How flashing is avoided:
- The shared check already shows the last saved Plus answer right away, so returning Plus users see "My Plus" immediately.
- The screen shows "Go Plus" only after it has fully opened and the check reports it is finished.
- So the label never switches from "Go Plus" to "My Plus". It can only go from neutral to the final answer.
- On the website for regular visitors there's nothing to check, so neutral switches to "Go Plus" almost at once.

On the You page this replaces its current Android-only Plus check with the shared one. That covers only the Go Plus button's hide rule and the Plan row value, plus removing the now-unused Android-only lines that fed them. The Go Plus button moves to just under the page header. Nothing else on that page changes, and purchase, restore, verification and access-check code is untouched.

## 4. Every page Home links to today, and where it is after

| Page | After |
|---|---|
| Uber, Lyft, 988, disclaimer, Help, /moment (15/30/60) | Home, unchanged |
| /myself | Home: I can handle this |
| /blueprint | Home: Before I go in. This also replaces My tempting hour blueprint, which goes to the same page. |
| /leave, /triggers | Home: In the moment |
| /companion | Home: Talk me through this moment. This also replaces Start voice guide, which goes to the same page. |
| /pick, /nearby | Home: Support |
| /gameday, /faith, /mocktails, /animals, /activities | Home: Explore |
| /confidence | Home: Explore, Dating & confidence. This also replaces Dating & intimacy, which goes to the same page. |
| /plus | Home: Plus bar, and You: Go Plus. These replace Start free 7-day trial. |
| /profile, /progress, /flex, /stories | Home: Me |
| /support | Home: Safe person chip, and the Support tab in the bottom bar |
| /guide, /privacy, /terms | Home footer |

On the Support page (reached from the Safe person chip or the Support tab):
- **My people**: the "Your people" section, with your saved contacts and their Text and Call buttons, plus the Call and Text tiles at the top.
- **Find a meeting** (correction): the "Meetings near you" section only appears when you arrive with the meetings state, so the Safe person chip and the Support tab don't show it. To get there: Home → I can handle this → Find a meeting. That option is always visible on Home now. /support and /myself are not changed.
- **Safe ride**: the Ride tile at the top, and the "Get home safe" section with its Rideshare card. The Uber and Lyft chips also stay on Home.

## 5. Is 30 still too crowded?

First screen on a 412 x 915 phone (estimated from the current sizes, to be confirmed by screenshot):
- The logo, name and Help button
- The crisis chips: Uber, Lyft, Safe person, 988, disclaimer
- The I NEED HELP NOW photo with 15/30/60, about 416 px tall
- The I can handle this card
- The "In the moment" title and the top of Before I go in and I need to leave
- The bottom bar

So about 11 tappable items before scrolling, and the crisis help fills most of the screen.

Why this is easier than today:
- The first screen is two choices: get help now, or "I can handle this."
- Every section has a clear name.
- Nothing is hidden, so there are no "did I miss something?" toggles.
- Every place appears once.
- The busy row of four icons is gone.

Honest view: 30 is still a long page, but most of it sits below the fold, in named groups. What could still be cut or grouped, **not** in this plan unless you approve it:
- Move Sober flex and Real sober stories off Home to the You tab (they're reflective, not in-the-moment). That would leave 28.
- Merge Activities into Find me something to do, since both are about picking something to do. That would leave 29.

## 6. Files that would change

- `src/routes/index.tsx`
- `src/routes/profile.tsx`: only the Go Plus move, its hide rule, and the Plan row value
- `src/__tests__/home-cleanup.test.ts` (new)

The bottom bar, photos, other pages, prices, product IDs, purchase, restore and verification code, and `codemagic.yaml` all stay as they are.

## 7. Planned tests (new file)

- Crisis chips and I NEED HELP NOW 15/30/60 come before any other card.
- Home has no "More options".
- No two Home links go to the same page, with the 15/30/60 /moment set exempt.
- Every page Home linked before is still on Home or in the bottom bar.
- Home has no lock icon, price, "trial" or "Cancel anytime".
- Home and You both use the shared Plus check, and Home never shows "Go Plus" while the check is still running.

All existing tests stay, unchanged.

## 8. Self-check

Three weakest assumptions:
1. My first-screen description is estimated from the current sizes. Real phones with browser bars may show less, so "I can handle this" might sit just below the fold.
2. Showing the neutral label for regular website visitors means one quick label change on open. I'm assuming that's fine, since it never shows the wrong answer.
3. Tiles about 120 px square are big enough for shaky hands. That's bigger than today's smallest tile, but smaller than the photo cards.

Confidence:
- Remove toggles and repeats: **High**. It only removes copies.
- Show I can handle this and move Triggers: **High**. These are existing cards, moved.
- Explore 3 x 2 tiles: **Medium**. It's a new smaller size of the existing photo card, and label fit needs a screenshot check.
- Plus bar and no-flash labels: **Medium**. It depends on timing in the shared check, which I'll cover with a test.
- You page Plus status and Go Plus move: **High**. It's one block moved and two values switched to the shared check.

## 9. Approved build conditions

- **Optional cuts**: neither is added.
- **Welcome and Help wording**: I'll read it without editing and report anything that no longer matches the new Home, such as "More options", "Start voice guide", the icon row or the trial card. If I don't inspect it, I'll mark it NOT VERIFIED.
- **Meetings path**: I'll walk through Home → I can handle this → the 60-second check-in → the final "Your call" screen → Find a meeting, and confirm /support opens with "Meetings near you" showing.
- **Explore labels**: may wrap onto a second line and are never cut off.
- **New test**: /myself still links to Find a meeting with the meetings state.
- **Checks**: Home and You at 412x915 and 1280x800, Light and Dark. 15/30/60, Help, every Home link, Plus status and every moved item are verified. Anything I can't check is marked NOT VERIFIED.
- **Report**: before and after counts, test totals, type check, screenshots, files changed, and start and end commit.
- **Not done**: no publish or merge, and fix/android-location-permission-launch3 is not touched.
