# Update Node version in codemagic.yaml

One-line change to the Codemagic build config.

## Change

In `codemagic.yaml`, under `workflows.android-release.environment`:

```text
node: 20.11.0   ->   node: v22.11.0
```

## Not touched

`instance_type: mac_mini_m2`, the `google_play_signing` group, all signing variables, `PACKAGE_NAME`, `java: 17`, workflow name, scripts, artifacts, and everything in the app itself (code, design, pages, images, branding, features).

The change syncs to the connected GitHub `main` branch automatically.
