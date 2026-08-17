# Treat sobriety data as sensitive health data

Goal: minimize what the app collects, keep it on the device, never let personal details leak into logs or third parties, and tell the user plainly what happens with their information.

## What's true today (verified)

- Everything personal lives only on the phone: profile (name, photo, mood, triggers, faith, contacts and phone numbers), saved spots, stories, drink favorites. No accounts, no backend database.
- Off-device calls are limited to: activity/faith suggestions (mood, energy, time, triggers, tradition — no name, no photo, no contacts), the Guide chat, nearby places (coordinates + a search word), and read-aloud text sent for voice.
- No analytics or tracking is wired in.

So the work is hardening and transparency, not undoing a data grab.

## 1. Collect less

- Stop sending the free-text "cause" and raw trigger wording to the AI when they aren't needed; send only the short coded choices the suggestion actually uses.
- Cap and trim what the Guide chat and read-aloud send, and never include name, photo, contacts or phone numbers in any request.
- Location is used only when the user taps a "find nearby" action, one coordinate per request, never stored.

## 2. Keep it off the logs

- Audit every error log in the server functions so no user text, coordinates, chat content, or spoken text is printed — log only status codes and an error type.
- Make sure the voice endpoint and nearby endpoint never echo request bodies into logs.

## 3. Give the user control

- On the You tab, add a small "Your privacy" block with two plain lines: "Everything you type stays on this phone" and "Nothing is shared unless you tap Call, Text or Share."
- Add "Delete everything on this device" — one confirm tap, clears profile, photo, contacts, stories, saved spots and favorites, then returns to a clean start.
- Add "Hide my details" for the shared/borrowed-phone case: blurs the name, photo and contact numbers until tapped.

## 4. Say it plainly

- Add a short `/privacy` page written by you-the-owner in everyday words: what is stored on the device, what leaves it (suggestions, nearby search, read-aloud), what is never collected (no account, no tracking, no selling), and how to erase it.
- Link it from the You tab footer. Keep it one screen, no legal jargon.
- The page states only what the code actually does; no compliance or certification claims.

## Technical notes

- New `src/lib/wipe.ts` clearing all `nsh.*` keys; wired to the delete button in `src/routes/profile.tsx`.
- Trim inputs in `src/lib/adventures.functions.ts`, `src/lib/animals.functions.ts`, `src/lib/guide.functions.ts`; scrub `console.error` payloads in those plus `src/lib/nearby.functions.ts` and `src/routes/api/voice.ts`.
- New route `src/routes/privacy.tsx` with its own head metadata.
- No design changes: same colors, fonts, logo, navigation and subscription flow.

## Not included

No account system, no server storage, no encryption-at-rest claims, no breach-notification tooling — there is no backend holding user data, which is the strongest position for this kind of app.
