# You page scroll test — result: no changes needed

Tested `/profile` scrolled fully to the bottom at 320x568, 360x640, 390x844, 414x896, 768x1024, and 1280x900.

At every size the "Delete everything on this device" button:

- renders fully on screen (48 px tall, full tap target)
- ends ~47 px above the top of the bottom navigation bar
- is directly tappable (nothing overlaps its center point)

The page reserves 112 px of bottom padding, which clears the 48 px nav plus safe-area inset on all tested widths.

## Proposed change

None. The layout already satisfies the requirement. If you'd like extra breathing room below the delete section, the one-line change would be increasing the page bottom padding from 112 px to 128 px — say the word and I'll apply it.
