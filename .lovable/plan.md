# Diagnosis: why $7.99 sends you to the YOU/Profile page on Android

## What I found
The Android app is a shell. It doesn't carry its own screens. Every time it opens, it loads the live website at www.nextsoberhourapp.com. I checked that live website today:

- The Apple (iOS) purchase code is there.
- The Google Play purchase code is **not** there. Product name next_sober_hour_plus doesn't appear, there's no Android check, and there are no Google Play log markers.

The Google Play work was finished in the editor, but **it was never published**. So your phone is still running the old Plus screen.

## Your 7 questions
1. **What runs on tap:** on the live site, the Continue button is a plain link to /profile, the "website version". The new handler (onContinueAndroid) exists only in the unpublished editor version.
2. **Does it call Google Play Billing?** Not on the live site. In the editor version it does: purchaseAndroid sends next_sober_hour_plus + monthly + the offer token Google returns.
3. **Redirect or guard?** None. No profile, login, or other redirect is involved. The button itself is just a link to Profile.
4. **Is the monthly plan queried?** Not on the live site. The query never runs there.
5. **Is Android detected?** The live site only checks for iOS. Android isn't recognised, so it shows the website version.
6. **Errors from the tap:** none should appear. It's an ordinary link, so Google Play is never contacted.
7. **Exact reason:** the Google Play changes haven't been published, so the phone loads the old Plus screen, where Continue goes to Profile.

## Proposed fix (needs your approval)
1. Publish the current version. No code changes. No new Android build or Play Console change is needed, because the app loads the website.
2. Fully close and reopen Next Sober Hour on your phone, open Plus, then tap $7.99 → Continue. Google Play's purchase sheet should open.
3. If it doesn't, the Plus screen has a diagnostics list (lines starting with PLAY_) that will show exactly where it stopped.

Note: publishing also sends every other unpublished editor change to the live website.
