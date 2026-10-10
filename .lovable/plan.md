# Put the build tool back to the live version, then verify

## Step 1 — One revert only
- package.json: change `@lovable.dev/vite-tanstack-config` from 2.25.3 back to 2.23.1, the version that went live on Oct 2.
- bun.lock: put back that package's Oct 2 entries (restore bun.lock's build-tool lines from the live commit b3469cc), so the lockfile matches what's live.
- Nothing else changes: no other packages, no TanStack versions, no app code.

## Step 2 — Verify
- Compare the editor with the live commit b3469cc and list every file that differs.
- Expected result, and nothing else:
  1. src/lib/iap-android.ts — timeout 90000 → 20000 and its "after 20s" comment (2 lines).
  2. src/routes/plus.tsx — the Diagnostics (testing only) panel removed (21 lines).
- If package.json or bun.lock still differ, or any other file shows up, report it and stop. I won't fix it without your OK.

## Step 3 — Type check
- Run `bunx tsgo --noEmit` and report the result.

## Not doing
- No publish, deploy, build, APK/AAB, or Play Console changes.
- No security or package updates. Skip the automatic update again.
- Stop after the report: the final diff and the type-check result.
