# Verify "Support Next Sober Hour" button placement

## Goal
Confirm the button on the You/Profile page sits correctly and works at mobile and desktop sizes. Verification only — no code changes unless something is broken.

## What gets checked
- Button is present on `/profile`, labeled "Support Next Sober Hour", directly below "Go Plus".
- It is not clipped, overlapped by the bottom navigation, or pushed off-screen.
- Tap target height stays at least 48 px and the label stays on one line.
- Tapping it opens the Founding Supporter page, and that page's button still points at the existing Stripe checkout link.
- It no longer appears on the Support page.

## Breakpoints tested
- Mobile: 390x844 and 320x640 (small phone)
- Tablet: 768x1024
- Desktop: 1280x900

## How it runs
Automated browser pass at each size: load `/profile`, scroll to the button, capture a screenshot, record its measured size and position, then tap through to `/founding-supporter` and read the Stripe URL off the checkout button.

## If something is off
Fix only the specific placement/sizing issue found (spacing, width, or bottom-nav overlap). No redesign, no copy changes, no changes to the Founding Supporter page or the Stripe link.
