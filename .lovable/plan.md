# Publish the current audited editor version

## What will happen
1. Check the latest security scan for unresolved critical issues. If any show up, I'll report them and ask before going further.
2. Publish the current editor version as it is. The Android app loads the live site, so your Internal Testing build picks up the change the next time it opens.
3. Report whether the publish request went through, then stop.

## What goes live
- The Android cancelled/stuck-purchase fix (`src/lib/iap-android.ts`): the four-way check, the 8-second checks, and the 90-second neutral message.
- The Android Profile screen showing "Plus" and hiding "Go Plus" once the server confirms the subscription (`src/routes/profile.tsx`). This was already in the editor and not yet live.

## Not done
No code changes, no package changes, no APK/AAB build, and no Play Console changes. Billing products, plans, prices, offers and iPhone billing stay as they are. The optional background check (Section 4) is not added.
