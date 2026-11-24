# Speed check: "Find me something to do" (/pick) — findings (read-only)

Measured on the live app (www.nextsoberhourapp.com) and the Preview, at app version 108bebf. No files changed.

## 1. Tap to first visible content (phone 412x915, Fast 4G, CPU slowed 4x)

| Page | From Home tap | Words on screen | Big photo shown |
|---|---|---|---|
| /pick | about 0.1 s | about 0.1 s | about 0.1–0.3 s (fades in) |
| /mocktails | about 0.1 s | about 0.1 s | about 0.1 s |
| /activities | about 0.1 s | about 0.1 s | about 0.1 s |

Opening /pick directly by web address (cold, nothing cached): blank for about 0.1–0.3 s, then the full page.

## 2. Download size when opening /pick from Home

- Total new download: about 70–120 KB.
- Biggest pieces: the AI choice panel code (about 20 KB, loads right away even though the panel is meant to load only when it opens), two photos (about 15 KB and 12 KB), the page itself (about 3 KB), AI request helpers (about 3 KB).
- The built-in idea list and photo lists are already in the main app code (about 84 KB for the whole app), so /pick adds almost nothing.

## 3. Does anything block the first screen?

- No loader and no server call before showing ideas. Built-in ideas show at once; the AI request runs in the background with the "Finding your adventure" badge.
- But: for anyone who has not chosen AI or built-in yet, the AI choice panel slides up about 0.5 s after opening and dims the whole screen (screenshot). It stays until they pick.
- The big card's photo fades in, so for the first moment the card looks like a pale gray box with faint white words (screenshot).

## 4. Website 1280x800 and second visit

- Website: content in about 0.05 s; second visit about 0.1 s. No blank screen seen.
- Second visit on the phone: about 0.25 s. No blank screen seen.

## I could not reproduce a long blank screen

Every test showed content in under half a second. A real Samsung can behave differently (Android app shell, slower phone, poor signal, first launch).

## Top 3 likely causes (ranked by evidence)

1. **AI choice panel dims the screen.** Evidence: screenshot at 4 s shows the whole page darkened under the panel on first visit. On a phone this can read as "nothing happened yet".
2. **Card fade-in on a slow phone.** Evidence: at 0.1 s the big card is a pale gray box with washed-out words; the photo only appears after the fade. On a slow Samsung this gray box could last noticeably longer.
3. **Android app cold start / weak signal.** Evidence: the live site needs about 334 KB on a cold open; Home took 3.8 s to be ready on slowed 4G. If the Samsung test was the first tap after launching the app, the wait is the app starting, not /pick.

## Possible fixes, safest first (none change which ideas show, AI consent rules, crisis links or wording)

1. Measure on the actual Samsung first: you tap once with the screen recorder on, and tell me if it was the Android app or the website, first launch or not.
2. Show the first card's photo at full strength right away (skip the fade on the very first card only), and load that photo with high priority.
3. Load the AI choice panel code only when the panel actually opens (matches the project rule; saves about 20 KB).
4. Delay the AI choice panel until the first card is fully shown (same wording, same choices, same rules — only later on screen). Needs your approval, since it touches when consent is asked.

## Not verified

- A real Samsung phone or the Android app shell.
- The newest Preview changes on the live site (the live site may be an older version).
