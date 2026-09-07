# Fix the iOS Codemagic build: missing native binding

## Problem

The ios-release build fails during "Build the web app" with:
"Cannot find native binding. npm has a bug related to optional dependencies."

Verified in the project: this app builds with **Vite 8, which bundles using Rolldown** (plus Lightning CSS). The native Mac packages it needs are `@rolldown/binding-darwin-arm64` and `lightningcss-darwin-arm64`. The repo has no `package-lock.json` (it uses `bun.lock`), and a known npm bug then skips those platform-specific optional packages — so the Mac build can't find its native binding.

Note: the previously suggested `@rollup/rollup-darwin-arm64` is the wrong package — Rollup is not part of this project's build stack. Installing it would not fix the error.

## Change (one file only: `codemagic.yaml`)

Replace the `ios-release > scripts > "Install dependencies"` step body:

```yaml
      - name: Install dependencies
        script: |
          set -e
          # No package-lock.json in the repo (bun.lock is used), so a known
          # npm bug skips platform-specific optional native packages.
          # Install the Mac ARM bindings Vite 8 / Rolldown and Lightning CSS need.
          npm install --legacy-peer-deps --include=optional
          npm install --no-save --legacy-peer-deps \
            @rolldown/binding-darwin-arm64@1.2.0 \
            lightningcss-darwin-arm64@1.33.0
```

Versions are pinned to the exact versions in the project's lockfile so npm can't pull a binding that mismatches the JS wrapper.

## What stays the same

- Android workflow: completely unchanged (per your instruction)
- All other iOS scripts: signing, export, artifacts, publishing, build numbers — unchanged
- Bundle ID, app code, screens, pricing, subscriptions — unchanged

## After the change

Start the `ios-release` workflow in Codemagic; it should pass "Build the web app" and continue to the .ipa export and App Store Connect upload.
