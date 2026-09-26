# Link "Next's Google Maps Platform" to NSH2

## What happens
1. I open the Google Maps connection card. It lists your existing connections. I can't pick one for you, so you'll make that choice with one click.
2. In the card, choose **Next's Google Maps Platform**. Don't click "New connection" and don't choose the plain "Google Maps Platform". You won't need to type an ID.
3. I confirm the project now uses your connection, then run one test search for nearby places to make sure Google answers.
4. If the link gives the key a new name, I update only the nearby-places search so it uses that key. Nothing else changes.

## Not changing
No screens, wording, Apple/iOS, Android, subscriptions, or any other features.

## Technical details
- Target connection: `std_01m3fwndmrfjn8vncysst53d65` (google_maps, gateway, linkable).
- The `standard_connectors--connect` tool only accepts `connector_id`, so the user picks the connection in the card.
- After linking, run `fetch_secrets` to check the key name that `findNearby` reads (`GOOGLE_MAPS_API_KEY`, or a `_2` suffix).
