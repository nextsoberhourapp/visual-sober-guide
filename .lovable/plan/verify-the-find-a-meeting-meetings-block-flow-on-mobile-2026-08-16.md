# Verify the Find a meeting → meetings block flow on mobile

Test the complete phone-sized journey from "I can handle this" → "Find a meeting" through to the in-person meeting card actions.

## What gets tested

1. Reach the control check from /myself
   - Start at /myself, advance through the 4 steps, land on "Your call."
   - Tap "Find a meeting" (Users icon)

2. Confirm the meetings block on /support?to=meetings
   - Page auto-scrolls so "Meetings near you" is visible
   - Three options render: "In person, close by", "Online right now", "Phone meeting"
   - "Get home safe" is not the landing point

3. Tap "In person, close by"
   - Lands on /nearby?k=meetings with "Meetings near you" header
   - Grants mock geolocation if the browser prompts

4. Verify each card action on a returned meeting
   - DIRECTIONS opens a Google Maps directions URI
   - CALL opens tel: when a phone number is present (or shows NO PHONE)
   - Heart save toggles the spot into "Saved sober spots"
   - Saved spot persists and shows its own Directions / Call / Remove buttons

5. Capture any failure
   - If Google Maps is not connected, note the "needs_connection" state instead of fabricated results
   - Screenshot the final state and any console errors

## How

Scripted Playwright pass on a 390×844 viewport:
- Set geolocation to a Detroit-area lat/lng so real meeting results can return
- Walk /myself steps using button clicks
- Tap the "Find a meeting" row
- Wait for scroll, screenshot the meetings block
- Tap the in-person card, grant location, wait for results
- Interact with the first result card: save heart, then directions, then call if available
- Screenshot after each action and read console logs

## If something is broken

Fix only the broken link or action behavior, then re-run that step. No visual or content redesign.
