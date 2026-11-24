# Batch F1b: Crisis row and hero text (plan only)

Start commit (current HEAD): **70e74ad**. The Batch F2 plan is also written and will be shown again after this one.

## 1. Crisis row: 988 visible without swiping
**Change:** the chip row stops scrolling sideways and wraps instead. 988 moves to first place. Every chip keeps its link, label, red or plain style, and 48 px height.

**Measured in Preview** (sizes as they are today; wrapping doesn't change them):

| Chip | Width | Height |
|---|---|---|
| 988 | 72 px | 48 px |
| Uber | 86 px | 48 px |
| Lyft | 80 px | 48 px |
| Safe person | 134 px | 48 px |
| Read the disclaimer | 187 px | 48 px |

**Phone 412×915:** there is 380 px of usable width (16 px side margins) and 8 px gaps.
- Row 1: 988, Uber, Lyft. That's 72 + 86 + 80 + 2 gaps = 254 px. Adding Safe person would make 396 px, which is over 380.
- Row 2: Safe person and Read the disclaimer. That's 134 + 187 + 1 gap = 329 px.
- So all five fit in two rows, with nothing shrunk or renamed.

**Website 1280×800:** the app column is 448 px wide, leaving 416 px usable.
- Row 1: 988, Uber, Lyft, Safe person (396 px).
- Row 2: Read the disclaimer.

## 2. I NEED HELP NOW stays prominent
Adding a second chip row moves the card down by **56 px** (48 px row plus 8 px gap), on both phone and website.

| Screen | Card today (top–bottom) | Card after | Screen height |
|---|---|---|---|
| Phone | 144–560 px | ~200–616 px | 915 px |
| Website | 144–512 px | ~200–568 px | 800 px |

The card, including 15/30/60, stays fully on the first screen in both. Its size, color and place in the page order don't change.

## 3. Hero description readability
"Feeling tempted or overwhelmed?..." changes from gray to near-white with a soft text shadow. The photo, wording, darkening, card size and 15/30/60 buttons don't change.

Note: commit 246f13b only removed the gray color from the Pick caption. It didn't add a shadow. Here I'd do the same and add a small soft shadow, written into this one line as `[text-shadow:0_1px_3px_rgb(0_0_0/0.6)]`, so no other file changes.

## Files that would change
- `src/routes/index.tsx`: the chip row, chip order, and the description line color
- `src/__tests__/home-cleanup.test.ts`: new tests only

## Planned tests (added to home-cleanup.test.ts)
1. The crisis row has no `overflow-x-auto` or `no-scrollbar`, and has `flex-wrap`.
2. `tel:988` is the first chip, and all five are still present with the same links and wording (Uber, Lyft, Safe person, 988, the disclaimer button).
3. The hero description doesn't use `text-muted-foreground`.

The existing "crisis chips before any card" test still passes as written: it checks that each chip appears before the first card, not their order. Every other test stays unchanged.

## Checks after building
At 412×915 and 1280×800, in Light and Dark, I'd confirm:
- All five chips show without swiping, with 988 first.
- I NEED HELP NOW and 15/30/60 are fully on screen.
- The description is clearly readable.
- I'd take four screenshots of the top of Home.
- I'd measure the chips again after the change.

## Self-check
**Weakest assumptions**
1. That the widths stay the same once the chips wrap. Chips aren't stretched or shrunk when they wrap, and I'll measure again to confirm.
2. That the gap between the two chip rows is 8 px. That depends on the same gap setting the row uses now.
3. That near-white reads well in Light mode too. The card always has a dark overlay, but I'll check in the screenshots.

**Confidence**
- Wrap and reorder the chips: High. It's a small change to one row, and the measurements leave room.
- The card stays on the first screen: High. There's about 300 px to spare on the phone.
- The readable description: High. It uses the same approach as 246f13b.
