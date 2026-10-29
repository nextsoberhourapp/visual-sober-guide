# Welcome + Help (?) — Revised pre-implementation plan (read-only)

Nothing has been changed, built or published. This review generated no AI or paid audio requests.

## 1. Feature scope and exact interactions

**A. Welcome pop-up (one panel)**
- Text: short intro explaining the NOW, DO, SUPPORT and YOU tabs.
- Buttons:
  - **SHOW ME HOW**: marks it seen, closes it, then opens `/help` (no extra history entry).
  - **START EXPLORING**: marks it seen, closes it, stays on NOW.
  - **Skip**: marks it seen and closes it right away. It's the first thing in focus order and always visible.
  - **Go to Support**: marks it seen, closes it, then opens the existing `/support`.
- No new 988 button and no onboarding questions. The existing 988 chip on NOW stays unchanged underneath.
- It's shown once to new and existing users (R1). Help → **Show the Welcome Again** reopens it.

**B. Help (?) Center at `/help`**
- A "?" button sits in the headers of NOW, DO, SUPPORT and YOU only.
- It contains:
  - instructions for the four tabs
  - FAQs drawn from features that really exist
  - `hello@nextsoberhourapp.com` as a mailto link, with the exact line "For technical app questions only. Please do not include personal recovery information."
  - Show the Welcome Again
  - one plain text/box placeholder for a future 30–45-second video, with no video tag, iframe or network load
  - a link to the existing Support page, kept visually separate from Help

**Missing references (blocking for copy):** I couldn't find the Stage 4 wireframes or the Stage 5 HTML prototype in the project or your uploads. I won't invent the final wording. Before implementation, please upload the Stage 5 HTML, or paste the approved Welcome and Help text. If you'd rather, I can draft FAQ copy from the existing features, but only as a separate draft for your approval.

## 2. File inventory (corrected)

Edited by hand: 6 existing files.

| # | File | Change |
|---|---|---|
| 1 | `src/components/visual.tsx` | Add an optional `help` prop to `TopBar`. When it's set, a 48px "?" link to `/help` appears (aria-label "Help"). When it isn't, nothing changes, so every inner screen stays the same. |
| 2 | `src/routes/index.tsx` | Add the "?" link to the existing NOW header. Mount `<WelcomeGate />` here only, not in root. |
| 3 | `src/routes/activities.tsx` | `<TopBar title="Do this instead" help />` |
| 4 | `src/routes/support.tsx` | `<TopBar title="Support" help />` |
| 5 | `src/routes/profile.tsx` | `<TopBar title="You" help />` |
| 6 | `src/__tests__/wipe.test.ts` | Add a check that `nsh.welcome.seen` is removed. |

New: 4 source files plus 2 test files.

| # | File | Purpose |
|---|---|---|
| 7 | `src/lib/welcome.ts` | `hasSeenWelcome()`, `markWelcomeSeen()` for the key `nsh.welcome.seen`. A `?welcome=1` search flag is used for Show the Welcome Again. |
| 8 | `src/components/WelcomeGate.tsx` | Reads the flag after hydration and lazy-imports the dialog only if needed. |
| 9 | `src/components/WelcomeDialog.tsx` | The single panel, built on the existing `ui/dialog`. |
| 10 | `src/routes/help.tsx` | The Help page, using `TopBar title="Help"` (no "?" on Help itself), with its own head(). |
| 11 | `src/__tests__/welcome.test.tsx` | Welcome behavior tests. |
| 12 | `src/__tests__/help.test.tsx` | Help page and "?" placement tests. |

Generated automatically, not edited by hand: `src/routeTree.gen.ts` regenerates to add `/help`.

Removed from the earlier plan: `src/routes/__root.tsx` (now untouched) and `src/lib/wipe.ts` (no change needed, since it already deletes every `nsh.*` key, lines 9-13).

Total: 6 edited, 6 new, 1 generated.

## 3. Startup, Android Back and accessibility

**What the code shows**
- The Android app is a Capacitor shell loading `https://www.nextsoberhourapp.com` (`capacitor.config.ts`).
- There's no `@capacitor/app` back-button listener and no `popstate` handling anywhere in the web code.
- So native Back falls to the default WebView behavior: go back in web history, or exit the app if there's none. This differs from browser Back and needs Samsung verification.

**Safest approach**
- **Mount on NOW only** (`index.tsx`). The timer (`/hour`), Guide, Faith, Plus and deep links never mount it, so it can't interrupt them. If someone deep-links in, it waits until they first reach NOW.
- **No clash with the AI consent sheet.** It isn't used on NOW (it's on profile, pick, guide, game-plan, confidence, animals, blueprint). The gate also skips opening if another dialog is already open (`[role=dialog][data-state=open]`).
- **No history workaround.** The dialog pushes no history entry. Escape closes it as Skip.
- **Android Back with the dialog open** (needs Samsung verification):
  - Fresh launch onto NOW has no history, so the WebView may close the app. The flag isn't set, so Welcome shows again next open. That's harmless, though repetitive.
  - To avoid that loop, the flag is saved as soon as the Welcome is shown, not when it's closed. Any exit therefore counts as seen.
  - This is the one behavior decision for you: see risk D2.
- **Router:** SHOW ME HOW and Go to Support use TanStack `navigate()` after the dialog closes. Show the Welcome Again uses `navigate({ to: "/", search: { welcome: 1 }, replace: true })` and the gate strips the flag, so no extra history entry is left behind.
- **Focus:** Radix moves focus into the dialog, starting at Skip, and traps it there. On close it returns to the trigger, or to the NOW heading on first launch.
- **Accessibility:**
  - TalkBack reads the dialog's title and description.
  - Targets are at least 48px, with no fixed heights and a scrollable panel so maximum font size doesn't clip.
  - Reduced motion turns off the animation (`motion-reduce:`).
  - Only Light/Dark theme colors are used, with contrast of at least 4.5:1.
- **Speed:** the dialog code loads only for people who haven't seen it. Help is its own page.
- **No effect on** AI, consent, voice, billing, timers, photos, rate limits or analytics. There are no network calls.

## 4. Unpublished Preview changes

**What I could verify**
- Preview code is at the latest commit (`3134d9a`). The last known published baseline from earlier records is `b742925`, and there are 601 commits since then.
- The hosting tools don't expose the exact live build, so I can't produce a precise diff against production.

**Pending in Preview, from earlier approved records, all believed not live:**
- built-in idea library (118 ideas) and copy and safety-wording fixes
- Light/Dark/System appearance control
- privacy batch: no saved AI results, Delete Everything revokes consent first, protection against late AI results
- lazy-loaded AI choice drawer, plus the Faith speed changes
- S1–S3 rate limits (AI, Voice, Maps) and Voice cross-site checks with 900-character chunking
- S4 owner sign-in limits, plus the owner-only visitor-address diagnostic
- Guide privacy notice and softened health claims, with neutral "Idea to try" labels
- golf photo and whole-word photo matching
- **Listen origin fix** (`ef9fde8`): adds `https://preview--visual-sober-guide.lovable.app`

**Live check (free, no audio):** I sent the live site an empty Voice request from the Preview address, from a fake site, and from production. All three returned 400, with no 403 cross-site rejection. That suggests production runs the older Voice code without origin checks, so the allowlist fix isn't live and isn't needed there yet. This is an inference, not proof.

The database rate-limit table already exists in the shared live database. Database changes apply immediately, but the code that uses it is unpublished.

**Answers**
1. **Yes.** Publish ships everything in Preview together. Welcome + Help can't be published on their own.
2. **No native build is needed.** The installed Android app loads the live website, so a publish reaches phones on next open, with no Play update.
3. **Still needing verification before release:**
   - Listen playing on Samsung (needs one short paid clip, with your approval)
   - trusted visitor-address header on the custom domain and Android
   - provider spending caps and the Maps key restriction
   - owner password strength
   - Samsung checks for consent, timer, Guide notice and theme
   - clinical/content review
4. **Preserving fixes and avoiding accidental publishing:** do nothing destructive. Don't press Publish until the November 1 approval. Every approved fix stays saved in Preview history. If needed later, a single known-good version can be restored from history and republished.

## 5. Tests

**Baseline:** the last recorded full run was 412 tests passing. Two later records exist:
- the golf-photo pass reported 454 passing
- the Listen-origin fix was reported as passing, but its exact count is cut off in my records

I haven't run tests in this review. I'll run the full suite before and after implementation and report both counts.

**Automated** (`welcome.test.tsx`, `help.test.tsx`, `wipe.test.ts`):
- Welcome shows when the flag is absent; it's hidden once the flag is set; the flag is set as soon as it's shown.
- SHOW ME HOW goes to `/help`; Go to Support goes to `/support`; START EXPLORING, Skip and Escape all close it and stay on `/`.
- No `history.pushState` or extra entry is created by open or close (spy). Show the Welcome Again replaces the URL and the welcome flag is removed from it afterward.
- It doesn't render when another dialog is open, and doesn't mount on `/hour`, `/guide` or `/faith`.
- The "?" button appears on the four tab pages only. `TopBar` without `help` renders no Help link. Help itself has no "?".
- Help's Back returns to the previous page (`TopBar` history behavior).
- The `nsh.welcome.seen` flag is removed by `wipeEverything()`.
- Exact email address and exact reminder sentence are present.
- No `video`, `iframe` or `audio` elements on Help; `fetch` isn't called while Welcome or Help renders; no new `nsh.*` key other than the welcome flag.

**Samsung manual checks:** Chrome Preview first; the installed app only after a future approved publish.
1. Clear site data, then open NOW: Welcome appears once. Reload: it's gone.
2. Try each of the four buttons on a fresh state.
3. Android Back gesture with Welcome open, in both Chrome and the installed app: note whether it closes or exits, and confirm it doesn't come back.
4. Back from Help returns to the tab you came from, for each of the four tabs.
5. TalkBack on: reads the title first, Skip is reachable, focus isn't lost.
6. Maximum font size and a 360dp-wide screen: nothing clipped, Skip visible.
7. Light and Dark mode.
8. 988 chip and Support links visible; check that the dialer opens without placing the call.
9. NOW → DO navigation, starting a timer to completion, and the timer isn't interrupted.
10. Listen and autoplay behave as before (one approved paid clip only).
11. AI consent sheet on You: Welcome never overlaps it.
12. Go Plus purchase and restore: installed app only, after publish.
13. Delete Everything brings the Welcome back.

## 6. Decisions and risks needing approval
- **D1:** approved Stage 4/5 wording. Please upload it, or approve drafted copy separately.
- **D2:** mark the Welcome seen when it's shown, which avoids a loop if Back exits the app. The alternative is marking it seen only when it's closed.
- **D3:** the video placeholder's text. It needs wording; no media is loaded.
- **R-A:** Android Back can't be fully established from the code and needs a Samsung check.
- **R-B:** publishing ships all pending Preview work, which still has the open checks listed in section 4.

## 7. Verdict
**REVISE PLAN.** The technical design is ready, but the approved Stage 4/5 copy is missing (D1). Once you provide it and choose D2, this becomes **PROCEED** with no other changes.
