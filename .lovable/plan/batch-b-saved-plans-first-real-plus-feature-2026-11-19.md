# Batch B: Saved plans (first real Plus feature)

Built in Preview on top of commit bb20a8d. Nothing is published or merged, and fix/android-location-permission-launch3 is not touched. If any step needs a file that isn't listed below, including for a build fix, I stop and ask you first.

## Status before starting
- There are no unsaved changes. The working copy matches bb20a8d.
- For the record, bb20a8d also contains bun.lock, package.json (Lovable build tooling 2.26.5 to 2.27.1) and the auto-generated previewAuthStorage.ts. Earlier I said the Batch A commit held only the 6 files and that the lock file change had its own commit. That was wrong.

## What users get
- **Everyone:** Blueprint builds a plan exactly as it does today.
- **Plus:** below "Your plan" there's a "Save this plan" box with a name field and a Save button. After saving it shows "Saved to My saved plans" with a link. At 20 plans it says "You have 20 saved plans. Delete one to save another."
- **Free:** only that save box is replaced by the Plus preview ("Save this plan" / "Keep your plans ready for the moments that test you.").
- The "Save my blueprint" button becomes a "My saved plans" link. The made-up "Coming up" row (Saturday game / Work dinner / Wedding) is removed.
- **New "My saved plans" screen:** it shows the phone-only note, then each plan's name, time window and when it was last used. Opening a plan shows its ideas and drink with pictures, plus Read my plan aloud, Text my person (or Pick my person), Uber and Lyft, Start this hour, and Delete with a two-tap "Sure?".
- **Plus ended but plans saved:** the full list still works, with one line saying "Saving new plans needs Plus." In the app that line links to Plus. On the website it says "Plus is available in the Android app".
- **Free with no plans:** the Plus preview, plus a "Build a plan now, free" link back to Blueprint.
- **You tab:** one "My saved plans" link next to Go Plus. It stays visible even when the Go Plus button is hidden for Plus members.

## Files (exactly your list)
- New: src/lib/saved-plans.ts, src/routes/plans.tsx, src/__tests__/saved-plans.test.ts, src/__tests__/saved-plans-screens.test.tsx
- Changed: src/routes/blueprint.tsx, src/routes/profile.tsx (one link only)
- Auto-generated: src/routeTree.gen.ts

## Technical details
- Storage uses the single key "nsh.plans" in the shape { v: 1, plans: [] }. Saved plans are capped at 20, and nothing is ever deleted silently. Names are trimmed to 40 characters and default to "My plan · <window>". Each save or read is wrapped in try/catch: bad entries are skipped, and if storage is blocked, the save returns { ok: false, reason: "error" }.
- What a saved plan keeps: id, name, createdAt, lastUsedAt, windowLabel, minutes (from Blueprint's existing `minutes`), up to 2 ideas as { title, caption } (the `image` field is dropped), and the drink as { name, build } or null. Before saving, only those fields are copied out. Contacts, places and image paths are never copied.
- Opening a plan uses component state, never the web address. Pictures come from `photoFor(title)`, with the default photo as fallback. The drink picture comes from the drink list by name, with the same fallback. The spoken text comes from `buildPlanText` with `hasPerson` taken from the profile at open time. The person is looked up from `loadProfile().contacts` at that moment.
- Start this hour opens `/hour` with `{ m: plan.minutes, a: "My saved plan" }` and calls markPlanUsed.
- Native detection reuses `isNativeAndroid` and `isNativeIOS` from src/lib/native (only read, not changed). plans.tsx and blueprint.tsx use `usePlusAccess` and `PlusGate` without changing them. profile.tsx imports neither.
- Tests cover the 15 cases you listed (9 storage, 6 screens), with `usePlusAccess` mocked. Then I run the full suite and type check and report the results, naming any known timeouts.
- The final report lists every changed file, checked against the change list, and suggests privacy wording for saved plans that is not applied.
