# Link "Next's Google Maps Platform" to this project

## Goal
Use your existing private Google Maps connection, **Next's Google Maps Platform**, for maps, nearby places, geocoding, and routes. No new connection will be created.

## Steps
1. Look up your workspace Google Maps connections and confirm that **Next's Google Maps Platform** exists and can be linked to this project.
2. Open the connection card and pick **Next's Google Maps Platform**. Don't pick the managed one, and don't click "New connection".
3. Confirm the link worked and the app's Maps key now comes from your connection.
4. Run one test nearby-places search to confirm Google answers. If Google refuses the request, I'll tell you exactly which key setting to fix in Google Cloud.

## Not changing
No screens, wording, Apple/iOS, Android, subscriptions, or other features. The nearby-places code stays as it is because it already reads the linked key.

## Technical details
- `standard_connectors--list_connections` (connector `google_maps`), then `standard_connectors--connect`.
- `findNearby` in `src/lib/nearby.functions.ts` already reads `GOOGLE_MAPS_API_KEY`. If the link produces a key with a suffix, such as `_2`, I'll update only that key name.
- For map display on www.nextsoberhourapp.com, your own key's allowed-websites list in Google Cloud must include `https://nextsoberhourapp.com/*` and `https://*.nextsoberhourapp.com/*`.
