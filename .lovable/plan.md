# Batch F2: Move "Me" from Home to You (plan only)

Start commit (current HEAD): **70e74ad**. F1 stays as built, unpublished, awaiting your visual review. Nothing in F2 is built until you approve it separately.

## 3. Real data: what is saved where (nothing changes)
- **Saved wins:** stored on the phone under `nsh.wins` in `src/lib/profile.ts`. `loadWins()` reads them, `logWin()` adds one (keeps the latest 500), and `winTotals()` adds them up (count, total minutes and hours, this-week minutes and hours). They never leave the device.
- **Profile (name, photo, settings):** `nsh.profile`, same file.
- **Sober Stories, including their photos:** `nsh.stories` in `src/lib/stories.ts` (`loadStories` / `saveStories`). Each story holds its photo, so there is no separate photo storage.
- F2 only **reads** wins with the existing `loadWins` / `winTotals`. No storage key, storage code, saved win, story, story photo, saved plan or setting is changed, moved, renamed or deleted. `src/lib/profile.ts`, `src/lib/stories.ts` and `src/routes/stories.tsx` are not touched.

## 4. Sober flex and Sober Stories (preferred approach: linked sections)
- Both stay as their own pages. Add, edit, delete and photos in Sober Stories work exactly as today.
- At the bottom of My hours won, add a section titled **"More from you"** with two labeled rows: **Sober flex** ("Share my story") opening /flex and **Real sober stories** ("90 seconds each") opening /stories. They use the same small row style and the same existing pictures as on Home today.
- My hours won already has a "Show my flex" button that opens /flex. I keep it, so /flex can be reached twice from that page. Say if you'd rather I remove the button.
- Behavior change: only *where* you reach these pages from. Sober flex's back arrow already goes to My hours won.
- I don't recommend merging either page. That would change how Stories works.

## 5. Made-up progress: each one fixed with real numbers or removed
| Where | Now | After F2 |
|---|---|---|
| You page, under your name | "20 hours protected" (always) | Your real total from saved wins, e.g. "3.5 hours protected". With no wins: "Your first hour starts here." |
| Sober flex, big photo | "20 hours protected" | Same real total, or the same kind message with no wins |
| Sober flex, Share button | Shares "20 hours sober, one hour at a time." | Shares your real total, e.g. "3.5 hours sober, one hour at a time." With no wins: "One hour at a time." (no number) |
| Sober flex, "Recent wins" (Game night, Bowling, Sunrise pictures) | 3 made-up wins | Removed. In its place, your latest 3 real wins as plain text rows (activity name or "Sober hour", minutes, date). With no wins: "Your wins will show here after your first finished hour." No pictures are added. |
| My hours won, "Hours you got through" (Game night, Sunday, After work pictures) | 3 made-up wins | Same as above: your latest 3 real wins as text, or the same kind message |

Stays exactly as today: the My hours won big number, its "this week / total" line, the 7-day chart, and its Share button (all already read real saved wins).

No-wins wording above is my draft. Say if you'd like other words.

## 6. Home after F2
Home ends: … Explore → Sober Hour Plus bar → footer (Guide, medical disclaimer, Privacy, Terms). Everything above the Plus bar, crisis help included, stays exactly as in F1.

**Count:** F1 has 30 tappable items. The Me section has 4 (My hours won, My profile, Sober flex, Real sober stories). 30 − 4 = **26**.

## Before / after lists
**Home Me section** — before: My hours won, My profile, Sober flex, Real sober stories. After: none.
**You page** — before: Go Plus (free users only) → photo, name, "20 hours protected" → rest of the page. After: Go Plus (unchanged, same Android-only check) → **My hours won card** (the same picture and title as on Home today, opens /progress) → photo, name, real total → rest of the page, unchanged.
**My hours won** — after: same top, chart and buttons as today; "Hours you got through" shows real wins; new "More from you" section with Sober flex and Real sober stories.

## 7. Tests
`src/__tests__/home-cleanup.test.ts`: in the "every page Home linked before" test, only the list changes:
```text
before: [... "/companion", "/pick", "/activities", "/nearby", "/profile",
         "/progress", "/flex", "/stories", "/plus", "/guide", "/privacy", "/terms"]
after:  [... "/companion", "/pick", "/activities", "/nearby",
         "/plus", "/guide", "/privacy", "/terms"]
```
**Needs your OK:** `/profile` must also come off this list. Home only links to it through the My profile card, which F2 removes. The test only reads Home's file, not the bottom bar, so it would fail. The You tab in the bottom bar still opens /profile. The new test file checks that /progress, /flex and /stories are still reachable. Nothing else in the file changes.

New file `src/__tests__/f2-me-to-you.test.ts`:
1. Home has no "Me" section title and no links to /progress, /flex, /stories or /profile.
2. The You page links to /progress; My hours won links to /flex and /stories.
3. The You page, My hours won and Sober flex contain no hard-coded totals (no "20 hours", no `\d+ hours protected` or `\d+ hours sober` text). Only these three files are checked, so 15/30/60, 988, prices and times elsewhere aren't flagged. The "20 min" setting choice on You isn't matched.
4. All three pages read progress from `loadWins` / `winTotals`, and `stories.tsx` still uses `loadStories` / `saveStories`.
5. A small check of the total wording using real saved wins: 0 wins gives the kind message, and 210 minutes gives "3.5 hours protected".

`always-free.test.ts` and every other test stay unchanged.

## 8. Files that would change
- `src/routes/index.tsx`: remove the Me section, plus any imports left unused
- `src/routes/profile.tsx`: My hours won card below Go Plus, and the real total
- `src/routes/progress.tsx`: real recent wins, plus the "More from you" section
- `src/routes/flex.tsx`: real total, real share text, real recent wins
- `src/__tests__/home-cleanup.test.ts`: the list only
- `src/__tests__/f2-me-to-you.test.ts`: new

The total wording is written in each page, with no new helper file. Not changed: `stories.tsx`, all storage code, the bottom bar, Plus, purchase and restore code, `codemagic.yaml`, all images.

## 9. Must stay true
Nothing is locked. Crisis help stays first on Home. The bottom bar is unchanged. Go Plus and the Android-only check stay as in F1. No new photos. Every existing test still passes.

## 10. Self-check
**Weakest assumptions**
1. That you want real recent wins shown as text rows rather than the section removed. Removing it is simpler; tell me if you prefer that.
2. That changing `/profile` in the F1 list counts as "the list only". It is the same line, but a 4th item.
3. That a win without an activity name should read "Sober hour".

**Confidence**
- Remove Me from Home: High (a self-contained block).
- My hours won card on You: High (it reuses the existing card).
- Real totals: High (they reuse `winTotals`, which My hours won already uses).
- Real recent wins: Medium (new display wording; older wins may have no title).
- Test updates: High.

**Might matter**
- Real totals show only after the page opens in the browser, so there could be a split-second blank, the same as My hours won today.
- The total isn't hidden by the You page's "hide my details" button today. I'd blur it with the name, since hours are personal. Say if you'd rather not.

**Questions:** (a) OK to remove `/profile` from the F1 list? (b) Text rows or remove the recent-wins sections? (c) Is the no-wins wording fine?
