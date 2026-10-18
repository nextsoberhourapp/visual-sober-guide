# Undo only the routine package update

Keep every Google Maps change. Undo only the package update and the single code fix it required. No publish, no deploy, no other changes.

## Steps
1. Put the three packages back to their earlier versions:
   - @tanstack/react-router 1.170.41 -> 1.170.18
   - @tanstack/react-start 1.168.60 -> 1.168.32
   - @tanstack/router-plugin 1.168.42 -> 1.168.23
2. In `src/routes/__root.tsx`, restore the error screen's original typing (`{ error: Error; reset: () => void }`) and remove the `ErrorComponentProps` import. This was added only so the code would pass type checks after the update.
3. Leave all Maps work as it is: ID-only saved spots, no caching or storing of place results, location notices, the explicit location button on the date-night plan screen, Google, data-provider and photo credits, the photo reference staying on the server, keeping place details out of read-aloud, the one-time cleanup, and all Maps tests.
4. Run all tests and the type check, then report exactly what was undone and the results.

## Note
The earlier versions are the ones the platform flagged for a known security problem. The preview will stay on those versions until you approve updating again.

## Technical details
- Use `bun add` with the exact three versions and `--minimum-release-age=0` so bunfig.toml doesn't block them. Do not change bunfig.toml.
- Check that package.json and the lockfile list exactly those versions afterward.
