# Publish the audited Android Google Play Billing version

No code changes. Publish the current editor version exactly as audited.

## Steps
1. Check the latest security scan for unresolved critical findings. If any exist, report them and stop for your decision.
2. Publish the current version to the live site (www.nextsoberhourapp.com and visual-sober-guide.lovable.app).
3. Report the publish result and stop.

## What goes live
- Android Google Play Billing: monthly, yearly (trial first, then standard), Restore Purchases, server verification with Google, PLAY_ diagnostics.
- Android Continue opens Google Play instead of linking to Profile.
- Nearby places search on your own Google Maps key (may already be live).
- Small preview sign-in fix.
- iPhone/Apple purchase flow and the website version unchanged.

## Known effect
- On Android apps without Google Play Billing (likely the current Production build), the Plus screen shows an "unavailable" message instead of linking to Profile. Nothing crashes and nobody is charged.

## After publishing (your test, one step at a time)
- Fully close and reopen the Internal Testing app, open Plus, check that PLAY_PLUGIN_AVAILABLE says true, then tap $7.99 and Continue with your license-tester account.

## Not included
- No Android build, no AAB, no Play Console changes, no code edits.
