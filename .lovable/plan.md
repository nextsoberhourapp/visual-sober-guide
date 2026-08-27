# Codemagic instance type change

One line, one file.

## Change

In `codemagic.yaml`, line 5:

```text
instance_type: linux_x2   ->   instance_type: mac_mini_m2
```

Nothing else in the file changes: workflow name, environment group, Node/Java versions, package name, signing setup, scripts, and artifacts stay exactly as they are.

## Notes

- No app code, design, pages, images, or branding are touched.
- The change syncs to the connected GitHub repo on `main` automatically through the existing GitHub connection.
