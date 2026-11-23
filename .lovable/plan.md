# Drink ideas page: two small changes (Preview only)

## 1. Heading back to "Drink ideas"
- Change "Something to sip" to "Drink ideas" in exactly two places: the profile labels (src/lib/profile.ts, `categoryLabels.drink`) and the hour screen title (src/routes/hour.tsx).
- The internal category value stays "drink"; links and saved settings are unchanged.
- Update src/__tests__/hot-cocoa.test.ts to expect "Drink ideas" instead of "Something to sip".

## 2. "DRINK-LIKE OPTIONS TRIGGER ME" button (src/routes/mocktails.tsx)
- Move the button and the small line under it ("Switch to simple options..." / "Showing simple options only...") to the top of the main drink screen: right under the page title, above the big drink photo.
- Stays on the main drink screen only, as now. Not added to "Build my own drink" or "Show the server".
- OFF look: a solid bright lavender-violet button with dark text, readable in Light and Dark mode. Not red (988/emergency), not teal ("Try this"), not orange ("Build my own drink").
- Larger text: same size and height as the other buttons on the page (16px text, 48px tall), with a matching larger icon.
- ON look: unchanged "TRIGGER-SAFE MODE ON" teal style, so OFF (violet) and ON (teal) are clearly different.
- Wording, what the button does, and the saved setting are unchanged.

Nothing else changes: no photos, drinks, favorites, other pages or files.

## Verify
- Phone-sized Preview (412x915), Light and Dark, button OFF and ON — 4 screenshots.
- Full test suite and type check; report files changed.
- Add one test: the button sits above the drink photo on the main screen and appears nowhere in the Build or Server views.

Preview only. No publishing, no merging, branch fix/android-location-permission-launch3 untouched.

## Technical details
- Add a semantic color token `--trigger` / `--trigger-foreground` (violet, hue ~300) for light and dark themes in src/styles.css, exposed as `bg-trigger text-trigger-foreground`. This is the one extra file beyond the request's list, needed because the project forbids hardcoded colors; say no and I'll reuse an existing color instead.
- Button classes: `min-h-12 text-base` and `size-5` icon in both states; ON keeps `grad-calm text-primary-foreground`.
