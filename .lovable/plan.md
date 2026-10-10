# Undo the build-tool change in package.json again, then verify

## Findings (checked just now against the live commit b3469cc)
- The revert ran earlier this turn, the type check passed, and at that point only the two approved files differed.
- Since then, package.json has moved back to `@lovable.dev/vite-tanstack-config` 2.25.3 (line 88). Neither of us made this edit; it looks like the platform updated it automatically.
- bun.lock still matches the live version.
- src/lib/iap-android.ts and src/routes/plus.tsx still contain only the two approved edits.

## Step 1 — One revert only
- package.json line 88: change 2.25.3 back to 2.23.1, taking the file from b3469cc. Change nothing else.

## Step 2 — Verify
- Compare the editor with b3469cc again.
- Expected result: only src/lib/iap-android.ts (2 lines) and src/routes/plus.tsx (21 lines removed).
- If the platform changes the version back again, report it and stop. That would mean the platform resets the version on its own, and we'd have to decide whether to publish with 2.25.3 included.

## Step 3 — Type check
- Run `bunx tsgo --noEmit`.

## Not doing
- No publish, deploy, build, APK/AAB, Play Console changes, or other package updates.
- Stop and report the final diff and the type-check result.
