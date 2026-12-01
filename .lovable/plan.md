# Batch R3-T1: truthful wording fixes (Preview only)

## Baseline
- Confirmed: HEAD is df6ecbb, working tree clean (no unsaved changes).

## Exact edits

### src/routes/support.tsx
1. Line 170: outgoing text changes from
   "I'm heading out — checking in so you know where I am."
   to exactly "Checking in so you know I'm thinking of you and staying on track."
   Title "Checking in", shareText → first-contact SMS → /profile fallback and Share2 icon unchanged.
2. Line 181: button label "Share where I am" → "Check in with my person".
3. Line 254: Rideshare item drops `caption: "2 min away"`; image, title, /leave unchanged.
4. Line 256: Faith line item drops `caption: "24/7"`; image, title, /faith unchanged.
   (Caption is already optional: "Call a friend" has none, so ImageRow needs no change.)

### src/routes/profile.tsx
5. Lines 380-381: remove the "Remind me later" (8:00 PM) and "Voice support" (On) rows. The "Plan" row (line 382) stays exactly as is.
6. Lines 19-20: remove `Bell` and `Mic` imports — confirmed they are used only in those two rows.

### src/lib/help-copy.ts (two lines only)
7. Line 51: "Tap Share where I am, or pick a GET HOME SAFE option." → "Tap Check in with my person, or pick a GET HOME SAFE option."
8. Line 60: remove "Under SHOW ME MORE OF, choose topics you like."

## Tests
New file `src/__tests__/truthful-wording-r3t1.test.ts` (source-text checks):
1. support.tsx and help-copy.ts do not contain "Share where I am"; both contain "Check in with my person".
2. support.tsx contains the exact new outgoing text; the share text contains no "where I am", "location", "heading out" or "I'm at".
3. support.tsx still uses title "Checking in", shareText, Share2.
4. support.tsx has no "2 min away" and no "24/7"; still has Rideshare → /leave and Faith line → /faith.
5. profile.tsx has no "Remind me later", "8:00 PM", or `label: "Voice support"`; still has `label: "Plan"` with the Plus/Free value.
6. help-copy.ts has no "SHOW ME MORE OF".
7. support.tsx still contains `tel:988` and "Crisis help line".

Existing tests checked:
- welcome-help.test.ts (line 32, asserts help copy lacks "Remind me later") — still passes, no change.
- plus-truthful.test.ts (line 13, bans "Voice support" on the Plus page) — still passes, no change.
- No existing test asserts the old wording positively, so no existing test needs updating.

## Changed files
- src/routes/support.tsx
- src/routes/profile.tsx
- src/lib/help-copy.ts
- src/__tests__/truthful-wording-r3t1.test.ts (new)
- (plan notes under .lovable/ only)

## Unchanged
Every crisis resource (tel:988, 911/988 wording), Get me a ride, Add a trusted contact, Call/Text/Ride/Share tiles, contacts and links, meetings, AppearanceControl, AI ideas toggle, My saved plans, Delete everything, billing, location, AI, analytics, wipe, comfort, package files.

## Acceptance
Only the files above change; new and full test suite pass; type check clean (any timeouts named); Preview check of Support and You; nothing published or merged; no Android build. If anything else must change, stop and report.
