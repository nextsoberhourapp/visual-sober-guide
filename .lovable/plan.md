# Java 21 in codemagic.yaml

One-line change to the Codemagic build config.

## Change

In `codemagic.yaml`, under `environment:`:

```text
java: 17   ->   java: 21
```

## Unchanged

`instance_type: mac_mini_m2`, `node: v22.11.0`, the `google_play_signing` group and all signing variables, package name, workflow name, scripts, artifacts, and all app code/design/pages/images/branding/features.

The change syncs to the connected GitHub `main` branch automatically.
