# Fix the "how to use the app" Welcome pop-up

## What the code does today (confirmed)
- Component: `src/components/WelcomeSheet.tsx`, mounted once in `src/routes/__root.tsx`. Wording in `src/lib/help-copy.ts`, key `nsh.welcome-seen`.
- It shows only when the current screen is one of the four main tabs AND `nsh.welcome-seen` is not `"1"`.
- The moment it appears, it saves `nsh.welcome-seen = "1"` (comment: "so Android Back never makes it return"). So it shows **once per device/browser, ever**, whether the person reads it, taps Skip, or taps Start.
- There is no "Don't show this again" option. Skip, Start, "Show me around" and "Go to Support" all just close it.
- If storage throws, it returns "don't show" — it stays hidden.
- Manual reopen exists: Help screen (? button on the four main tabs) → "Show the Welcome again", which clears the key and goes Home.
- Delete Everything clears it (key is under `nsh.*`).

## Likely cause on the sister's phone
Code supports this conclusion: the pop-up is designed to show only on the very first visit on that browser/app. If she had opened the site or app before (even briefly, or a link that later reached Home), it was already marked seen and will never return. Two other code paths also hide it: opening straight to a non-main screen (e.g. a shared link) delays it, and blocked/private storage hides it entirely.
Needs a real-device check (I can't confirm from here): whether she had opened it before, which browser/app she used, and whether storage was blocked.

## Required behavior
- Show on every app open, by default.
- Add a clear "Don't show this again" button. Only that button saves the opt-out.
- Skip / Start / Show me around / Go to Support / Android Back close it for this open only.
- Manual reopen stays on the Help screen.

## What "opens the app" means — recommendation
Options: cold launch, page refresh, returning from background, switching tabs.
Recommend the smallest behavior: **once per app load** (cold launch or browser refresh/new tab). Not on returning from background, not on tab switches inside the app. That avoids nagging during a crisis and keeps Android Back from making it reappear (it's shown at most once per load).

## Planned changes (isolated)
1. `src/components/WelcomeSheet.tsx`
   - Replace "mark seen on show" with an in-memory "already shown this load" flag (module-level), so it appears at most once per load and never after Back or tab switches.
   - Read a new opt-out key `nsh.welcome-hidden` = `"1"`; if present, don't show.
   - Add a "Don't show this again" text button (min 48px tap target) that saves the key and closes.
   - Keep the four-main-tab rule (so it never covers a crisis/flow screen opened by link); it shows the first time the person lands on a main tab that load.
   - If storage can't be read, show it (default) — opting out then just can't persist.
2. Old key `nsh.welcome-seen`: ignored and removed on startup, because it was saved for everyone who merely saw it, not people who opted out. Result: every existing user sees it once more and can then choose "Don't show this again".
3. `src/lib/help-copy.ts`: rename the key constant and add the button label "Don't show this again".
4. Help screen "Show the Welcome again": clears the opt-out key and opens the pop-up now (via the same shared function), so it works even inside the same load.
5. Delete Everything: no change needed — new key is under `nsh.*`.

Not touched: routing, onboarding beyond this sheet, subscriptions, AI, privacy, any other screen.

## Tests and checks
Unit tests in `src/__tests__/welcome-help.test.ts` (replace the "shows once, then never again" test):
- First open, empty storage, main tab → shows.
- Close without opting out → nothing saved; next load → shows again.
- "Don't show this again" → key saved; next load → hidden.
- Only shown once per load (second main-tab visit in same load → not shown).
- Help "Show the Welcome again" → clears opt-out and shows.
- Legacy `nsh.welcome-seen` present without opt-out → still shows.
- Storage throws → shows, no crash.
- Key stays under `nsh.`.

Browser checks (phone size, Light and Dark), each in a fresh browser profile:
- Fresh device: open → pop-up shows.
- Tap Skip → reload → shows again.
- Tap "Don't show this again" → reload → stays hidden.
- Help → "Show the Welcome again" → shows.
- Switch tabs after closing → does not reappear.

Labelled as automated tests and browser preview only. Real-device check still needed: installed Android app (and iPhone) cold launch vs return from background, and the sister's phone.

## Open question for the founder
Confirm "once per app load" (cold launch / refresh), not on returning from background.
