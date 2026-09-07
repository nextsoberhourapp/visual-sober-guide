# Fix Codemagic iOS Build — npm Rollup Native Binding Error

## Problem

The ios-release build fails in "Build the web app" with "Cannot find native binding. npm has a bug related to optional dependencies."

Root cause: this repo has no `package-lock.json` (it uses `bun.lock`). A known npm bug (npm/cli#4828) skips installing optional platform-specific native packages in that situation. On the Codemagic Mac (Apple Silicon), the web build then fails because Rollup's native binding `@rollup/rollup-darwin-arm64` is missing (LightningCSS has the same failure mode via Tailwind v4).

## Change — `codemagic.yaml` only, ios-release "Install dependencies" step

### Before
```yaml
      - name: Install dependencies
        script: |
          npm install --legacy-peer-deps
```

### After
```yaml
      - name: Install dependencies
        script: |
          set -e
          # This repo has no package-lock.json (it uses bun.lock), which triggers
          # a known npm bug where optional native bindings (Rollup, LightningCSS)
          # are not installed and the web build fails with
          # "Cannot find native binding". Install them explicitly.
          npm install --legacy-peer-deps --include=optional
          npm install --no-save --legacy-peer-deps \
            @rollup/rollup-darwin-arm64 \
            lightningcss-darwin-arm64 || true
```

Notes:
- `--include=optional` asks npm to install optional deps; the explicit `--no-save` install of the two Mac ARM64 bindings guarantees the bindings exist even if the npm bug still skips them.
- `--no-save` means `package.json` is not modified; nothing is added to the app's real dependencies.
- The `|| true` keeps the install step from failing if a binding package is already present.

## What stays untouched

- No changes to app screens, pricing, subscriptions, product IDs, navigation, branding, plugins, permissions, or iOS features.
- No changes to `package.json` / lockfile contents.
- The entire `android-release` workflow is unchanged.
- All other ios-release steps (build, sync, icons, permissions, signing, archive, export, App Store Connect upload) are unchanged.
- Bundle ID `com.mmlegacyholdings.nextsoberhour` unchanged.

## After approval

- I apply the edit above, verify the YAML structure, and report exactly what changed.
- I will NOT start a Codemagic build — you run it yourself when ready.
