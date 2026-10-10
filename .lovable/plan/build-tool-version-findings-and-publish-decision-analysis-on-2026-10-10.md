# Build-tool version: findings and publish decision (analysis only)

## What I found (read-only, compared with live commit b3469cc)
- **package.json** says `@lovable.dev/vite-tanstack-config` 2.25.3. It said 2.23.1 right after my revert.
- **bun.lock** has also moved to 2.25.3 now (lines 76 and 292). Your check happened before the lockfile caught up.
- **What's installed:** 2.25.3.
- **App code:** still only the two approved edits:
  - src/lib/iap-android.ts changes 2 lines (90000 → 20000, and the comment that goes with it).
  - src/routes/plus.tsx loses 21 lines (the Diagnostics panel).
  - No other app files differ.

## Is the platform enforcing it?
- Most likely yes. Neither of us made the bump, and it came back by itself within minutes of my revert, in both files.
- This package is Lovable's own build tool. The project settings treat it as platform-managed: it's on the list of packages that skip the 24-hour new-release wait.
- Lovable's docs don't say whether it's auto-updated or whether it can be pinned. I can't fully confirm this from the docs.

## Can 2.23.1 stay pinned through publish?
- Probably not reliably. A third revert would most likely be undone again before or during publish.
- Lovable support can confirm this if you need certainty.

## Is publishing with 2.25.3 risky?
- **Mismatch risk:** none now. package.json, bun.lock and what's installed all agree on 2.25.3. Your concern about a package.json/bun.lock mismatch has already gone away.
- **Build risk:** low. The preview has been building and running on 2.25.3, and the type check passes. It only controls how the site is built, not app or billing code.
- **What's left:** a small risk that the production build behaves differently from the live Oct 2 build. You'd catch it with a quick check after publishing: open the site, open Plus on Android, and make sure Continue opens Google Play.

## Recommendation
- Publish with 2.25.3 included. Don't revert again.
- After publishing, check that the live site loads and that the Plus screen no longer shows the Diagnostics panel.

## Not doing in this step
- No edits, no reverts, and no publish, build, deploy, APK/AAB or Play Console changes.
