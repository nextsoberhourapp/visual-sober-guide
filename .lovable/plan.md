# Batch F1: Home screen cleanup (plan only)

Start commit (actual HEAD): **bc37699**. No files changed.

## Step 1: Home today, top to bottom

| # | Item | Goes to | Note |
|---|------|---------|------|
| 1 | Help (?) | Help | |
| 2-5 | Uber, Lyft, Safe person, 988 | Uber, Lyft, /support, call 988 | Safe person = /support (A) |
| 6 | Disclaimer button | opens note | |
| 7-9 | I NEED HELP NOW 15 / 30 / 60 | /moment | |
| 10-11 | Before I go in, I need to leave | /blueprint (B), /leave | |
| 12 | More options #1 | hides: I can handle this (/myself) | |
| 13-16 | Game day, Triggers, Faith & quiet, Drink ideas | /gameday, /triggers, /faith, /mocktails | |
| 17 | More options #2 | hides: Dating & confidence (/confidence, C), Animal lovers | |
| 18-20 | Talk me through this moment, Find me something to do, Start voice guide | /companion (D), /pick, /companion (D dup) | |
| 21-24 | Activities, Near me, Safe ride, My people | /activities, /nearby, /support (A dup), /support (A dup) | |
| 25 | More options #3 | hides: My tempting hour blueprint (/blueprint, B dup) | |
| 26-29 | My profile, My hours won, Sober flex, Real sober stories | | |
| 30 | More options #4 | hides: Find a meeting (/support, A dup), Start free 7-day trial (/plus), Dating & intimacy (/confidence, C dup) | |
| 31-33 | Guide, Privacy, Terms | | |

Logo is not tappable. **Count: 33 visible tappable items + 6 hidden = 39.** 4 toggles. **Duplicates: 7 extra links** (/support x4, /companion x2, /blueprint x2, /confidence x2).

## Step 2: New Home, top to bottom

1. **Right now** (no change): Help, Uber, Lyft, Safe person, 988, disclaimer, I NEED HELP NOW 15/30/60. (9)
2. **I can handle this** card, visible, right under it (/myself). (1)
3. **In the moment**: Before I go in, I need to leave, Triggers (photo cards; Triggers moves here). (3)
4. **Support**: Talk me through this moment, Find me something to do (big photo cards, unchanged), Near me (/nearby, as a list card). (3)
5. **Explore**: Game day, Faith & quiet, Drink ideas, Dating & confidence, Animal lovers, Activities. Small plain tiles with their existing photos, no tags, locks or prices. (6)
6. **Go Plus bar**: "Go Plus: see what's included" (/plus); says "My Plus" when Plus is on. No price or trial words. (1)
7. **Me**: My hours won, My profile, Sober flex, Real sober stories, unchanged. (4)
8. **Footer** unchanged: Guide, medical disclaimer, Privacy, Terms. (3)

## Success measures

| Measure | Before | After |
|---|---|---|
| Tappable items | 33 visible (+6 hidden) | 30, all visible |
| More options toggles | 4 | 0 |
| Duplicate links | 7 | 0 |
| Crisis help first, unchanged | yes | yes |
| Every page still reachable | | yes (below) |

## Where removed items still live

- Start voice guide: Talk me through this moment (same page).
- Safe ride, My people, Find a meeting: Safe person chip and the Support tab.
- My tempting hour blueprint: Before I go in (same page).
- Dating & intimacy: Dating & confidence (same page).
- Start free 7-day trial: the new Go Plus bar, and the You tab.

## You tab

Move the existing "Go Plus" button (and its "hide when Plus" check) from the bottom of the You page to right under the page header. Nothing else moves.

## Files that would change

- `src/routes/index.tsx`
- `src/routes/profile.tsx` (move one block)
- `src/__tests__/home-cleanup.test.ts` (new)

No photos, other pages, prices, purchase, restore or verification code, or `codemagic.yaml`. Bottom bar untouched.

## How it would look

- **Phone 412x915**: crisis chips and the red-ringed hero fill the first screen as today; "I can handle this" peeks just below. Then a 2-across photo grid for In the moment (Triggers spans full width as the third), the two wide Support cards plus a Near me list card, Explore as a 3-across grid of smaller square tiles (two rows), a slim Go Plus bar, Me, footer.
- **Website 1280x800**: the app stays in its centered phone-width column, so layout is the same as the phone, with more space around it.
- **Light and Dark**: only existing colors and card styles, so both themes behave as today. I'll screenshot all four.

## Planned tests (new file)

- Crisis chips and I NEED HELP NOW 15/30/60 appear before any other card.
- No "More options" on Home.
- No two Home links share a page.
- Every page Home linked before is still on Home or in the bottom bar.
- No lock icon, price, "trial" or "Cancel anytime" text on Home.

All existing tests stay, including the I NEED HELP NOW and Help button tests.

## Self-check

**3 weakest assumptions**
1. "One row" of 6 Explore tiles: on a 412-wide phone, 6 in one row makes each tile about 60 px with unreadable labels. I'm assuming a 3x2 grid of smaller tiles is OK (or a sideways-scrolling row).
2. The Plus check: Home would use the shared Plus check (counts web testers and owner access), but the You page today hides Go Plus using an Android-only check. They could disagree (Home says "My Plus" while You still shows "Go Plus"). I'm assuming leaving the You page check as-is is right, since you said change nothing else there.
3. Removing the "Find a meeting" shortcut is fine because Support tab is one tap away.

**Confidence**
- Remove toggles and duplicates: High, pure removal of repeats.
- Move I can handle this and Triggers: High, existing cards, just relocated.
- Explore tiles: Medium, needs a smaller tile style built from the existing card; layout question above.
- Go Plus bar: Medium, the Plus check briefly shows "free" while it loads, so the bar may flash "Go Plus" then switch to "My Plus".
- You tab move: High, one block moved.

**Not yet considered / might matter**
- Other pages linking into Home only link to "/", so nothing breaks. No saved settings depend on Home layout (the More options open/closed state is not saved).
- Website and Android app use the same Home, so both change together once published.
- Welcome panel and Help center text describe Home; I'll check they don't mention "More options" and will report if they do (wording lives in help-copy, outside scope, so I'd ask first).

**Strongest argument against**: moving "I can handle this" up and adding Explore makes the page longer, and showing six Explore tiles at once could feel just as busy as the toggles did.

**Questions for you**
1. Explore on a phone: 3x2 grid of small tiles, or one sideways-scrolling row?
2. If Home says "My Plus" for a web tester, should the You page's Go Plus button also hide for them (that changes its check, a small extra change)?
