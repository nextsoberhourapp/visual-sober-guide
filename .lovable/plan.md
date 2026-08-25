# Boost Tap Target Sizes Across Next Sober Hour

## Goal
Make every interactive element comfortable to tap with glasses or less-precise motor control. This is an accessibility-only pass; no feature changes, no redesign, no copy changes, and no navigation changes.

## What we'll do

### 1. Enforce a 44–48 px minimum hit area
- **Shared components in `src/components/visual.tsx`**
  - `ActionButton` / `LinkButton`: ensure min-height ≥ 48 px and text ≥ `text-base`.
  - `IconTile`: ensure tile height ≥ 88 px, icon circle ≥ 48 px, label text ≥ `text-sm`.
  - `PhotoCard`: top-left icon circle ≥ 44 px; keep full card tappable.
  - `ListCard`: min-height ≥ 56 px; title text ≥ `text-base` if possible.
  - `TopBar` back button: increase from 40 px to 48 px.
  - `WhyChip`: increase tap target to ≥ 44 px and bump font to `text-sm`.
  - `DisclaimerButton`: already 44 px; keep, but ensure icon/text scale.
  - `PhotoPicker`: already 64 px; keep.
- **Bottom navigation (`src/components/BottomNav.tsx`)**
  - Increase each link to min-height ≥ 48 px and label text ≥ `text-sm`.
- **Route-specific touch targets**
  - `support.tsx`: contact text/call circles from 36 px to 44 px.
  - `profile.tsx`: chips from ~32 px to ≥ 44 px; privacy toggle from 40 px to 44 px; contact remove button from 32 px to 44 px.
  - `index.tsx`: small pill buttons (Uber/Lyft/Safe person) from ~36 px to 44 px; hero toggle labels from 11 px to 12–13 px.
  - `stories.tsx`: close/delete buttons from 32 px to 44 px.
  - `mocktails.tsx`, `animals.tsx`, `blueprint.tsx`, `confidence.tsx`, `hour.tsx`, `moment.tsx`, `myself.tsx`, `companion.tsx`, etc.: bump any `size-8`, `size-9`, `text-[10px]`, `text-[11px]`, `py-1`, `py-1.5` interactive controls to the new minimums.

### 2. Keep text readable at the same time
- Small labels that are not interactive (e.g., captions, helper text) can stay small.
- Any interactive label or chip moves up to `text-sm` or larger.
- Avoid layout breaks: keep spacing tight but increase padding/height rather than adding huge gaps.

### 3. Verify the Founding Supporter flow
- Confirm the `/profile` page still renders a `LinkButton` to `/founding-supporter` labeled **Support Next Sober Hour**.
- Confirm `src/routes/founding-supporter.tsx` still opens the existing Stripe checkout URL (`https://buy.stripe.com/aFa00l9fC2Jg8xIdtH38400`) via `window.location.href`.
- Run a Playwright check that taps the profile button and lands on the Founding Supporter page, then verifies the Stripe checkout URL is present on the button/link.
- No changes to the Founding Supporter page, Stripe link, or payment logic.

### 4. Validation
- Type-check and build check.
- Playwright navigation smoke test for at least `/`, `/profile`, `/support`, `/founding-supporter`, and `/hour`.
- No visual regressions beyond the intentional larger touch targets.

## Out of scope
- No new features.
- No changes to copy, colors, fonts, layout, subscription logic, or the Stripe URL.
- No redesign of any page.
