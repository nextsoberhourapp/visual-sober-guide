# Batch R3-T2: remove the sample name and contacts for new users (Preview only)

## Baseline
- HEAD is bcb7687 and there are no unsaved changes. Confirmed with git.

## One conflict that needs a decision before building
The test "no source file under src/ (excluding tests) contains Coach Mike" would fail even after this batch. The reason is a code comment in `src/lib/ai-payload.ts` line 232: `// Longest first so "Coach Mike" is replaced before "Mike".` That file is not on the allowed list, so per the instructions I am stopping and reporting. Options:
- A. Allow a one-word comment edit in ai-payload.ts, for example "Coach Sam". The code does not change.
- B. Keep the file out of scope and have the test skip comment lines, checking only code text. Recommended.
- C. Have the test skip ai-payload.ts by name.

## Edits
1. `src/lib/profile.ts`, in defaultProfile only:
   - `name: "Alex"` becomes `name: ""`.
   - The contacts list (Jess, Coach Mike, Pastor Ruiz) becomes `contacts: []`.
   - loadProfile, saveProfile, storage keys and merge logic stay as they are, with no migration. A saved "nsh.profile" still wins through `{ ...defaultProfile, ...saved }`, so existing names and contacts stay exactly as stored.
2. `src/routes/profile.tsx`:
   - a. The placeholder changes from "Your name" to "Add your name". aria-label stays "Your name".
   - b. Under "Trusted contacts", when `(p.contacts ?? []).length === 0`, it shows `<p>Add the people you trust. They stay on this phone.</p>` above the Add contact button, styled as muted small text. When contacts exist, it renders nothing new. Add, edit, two-tap remove and saving stay unchanged.
3. `src/routes/support.tsx`:
   - `useState<Contact[]>(defaultProfile.contacts)` becomes `useState<Contact[]>([])`.
   - `defaultProfile` is dropped from the import because it becomes unused.
   - Nothing else changes.

## Empty-contacts and empty-name check (code read, no changes)
- Support: shows the "Add my person" link when there are 0 contacts, and the map draws nothing. Check in uses `contacts.find(c => c.phone)` and falls back to share, then to /profile. Safe.
- Leave: `(loadProfile().contacts ?? []).find(c => c.phone)` returns undefined and the existing fallback runs. Safe.
- Blueprint: `profile.contacts.find(...)` returns undefined, so the person row is omitted. Safe.
- Saved plans: `contacts.find(...) ?? null`, so the person is null. Safe.
- Guide: `contacts.map(c => c.name)` returns [], so there are no names to redact. Safe.
- Companion: does not read contacts or the name. Safe.
- Name: only the You name input shows it. Every other `.name` shown is a place or plan name. An empty name shows the placeholder, with no fictional fallback.
- Delete Everything: `setP(defaultProfile)` now resets to an empty name and no contacts, which is the intended result. Wipe code is unchanged.
- Other screens (pick, moment, nearby, confidence, animals, activities, game-plan, myself, SpiritualFlow) start from defaultProfile but do not show the name or contacts. No effect.

## Tests (new file `src/__tests__/no-sample-profile-r3t2.test.ts`)
1. defaultProfile.name is "" and defaultProfile.contacts is [].
2. No non-test file under src/ contains "Coach Mike", "Pastor Ruiz" or `name: "Alex"`. Comments are handled per the decision above.
3. With a saved profile holding a name and contacts (including Jess, Sister, empty phone), loadProfile returns them unchanged and never calls setItem.
4. profile.tsx has the "Add your name" placeholder, the empty-contacts line and the "Add contact" button.
5. Adding and editing a contact, then saving with saveProfile, reads back the same contact through loadProfile.
6. support.tsx starts with `useState<Contact[]>([])` and still contains "Add my person", tel:988 and "Crisis help line".

## Existing tests
None rely on the old sample defaults. Tests that use "Jess" or "Coach Mike" build their own data and stay unchanged: ai-payload, spots, saved-plans and privacy-batch1. Tests that spread defaultProfile (library, nearby-state, moment-empty, pick-empty, ai-consent, triggers-cleanup) do not use the name or contacts.

## Changed files
- src/lib/profile.ts
- src/routes/profile.tsx
- src/routes/support.tsx
- src/__tests__/no-sample-profile-r3t2.test.ts (new)
- src/lib/ai-payload.ts, only if option A is chosen (comment only)

## Acceptance
- Only the files above change.
- The new and full test suites pass, and the type check passes. Any timeouts will be named.
- Nothing is published or merged, and no Android build is started.
