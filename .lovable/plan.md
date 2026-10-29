# Welcome + Help (?) — Pre-implementation safety report (read-only)

Nothing has been changed, built or published.

## 1. What controls headers, navigation and startup (verified)

| Area | File | Fact |
|---|---|---|
| Startup / app shell | `src/routes/__root.tsx` | `RootComponent` runs appearance, legacy-cache purge, beta recheck, places migration; renders `<Outlet />` + `<BottomNav />` |
| Bottom tabs | `src/components/BottomNav.tsx` | Fixed 4 tabs: Now `/`, Do `/activities`, Support `/support`, You `/profile` |
| NOW header | `src/routes/index.tsx` (lines 76-79) | Own inline header: logo + "Next Sober Hour". 988, Safe person, Uber/Lyft, disclaimer chips right below |
| DO / SUPPORT / YOU headers | `src/components/visual.tsx` `TopBar` | Shared sticky header with Back + title. **Also used by many other screens** (guide, faith, timer flows, etc.) |
| Urgent support | `src/routes/support.tsx`, 988 chip on Now, `DisclaimerSheet.tsx` (911) | Existing — reuse, don't duplicate |
| Delete Everything | `src/lib/wipe.ts` | `wipeEverything()` removes every `nsh.*` localStorage key |
| Support email | `terms.tsx`, `privacy-policy.tsx` | Already lists hello@nextsoberhourapp.com |

No existing Help, onboarding or welcome code exists (searched).

## 2. Smallest file set

Modified (4):
- `src/components/visual.tsx` — add an **optional** `help` prop to `TopBar` that shows a 48px "?" link to `/help` (aria-label "Help"). Off by default, so every other screen stays identical.
- `src/routes/index.tsx` — add the same "?" link at the right of the existing Now header. Nothing else on Now changes.
- `src/routes/activities.tsx`, `support.tsx`, `profile.tsx` — pass `help` to `TopBar` (one word each). *(That's 3 one-line edits; total modified = 5 files.)*
- `src/routes/__root.tsx` — mount a lazy-loaded `<WelcomeGate />` beside `<BottomNav />`.

New (4):
- `src/lib/welcome.ts` — tiny: `hasSeenWelcome()`, `markWelcomeSeen()`, `openWelcome()` (in-memory event so Help can reopen it).
- `src/components/WelcomeGate.tsx` — checks flag after hydration; only then lazy-imports the dialog.
- `src/components/WelcomeDialog.tsx` — the 4-step intro (NOW, DO, SUPPORT, YOU), SHOW ME HOW / START EXPLORING / Skip, plus urgent-support row.
- `src/routes/help.tsx` — Help page using `TopBar title="Help"`: four tab instructions, FAQs, "Replay welcome", mailto link, text-only "Tutorial videos coming later" placeholder, and a separated red "Need help right now? → Support / 988" block. Own `head()`.

Plus tests (see 7). `wipe.ts` needs **no change**.

## 3. Design / navigation intact?
Yes. Bottom tabs untouched; no new tab. Only visible change on existing screens is one small "?" icon in four headers. Help is a normal page, so Back works like any other.

## 4. Welcome accessibility behavior
- Built on existing `@/components/ui/dialog` (Radix): focus moves to the dialog title on open, focus trapped, Escape = Skip, focus returns to page on close; `role="dialog"`, `aria-labelledby`/`aria-describedby`; step change announced with `aria-live="polite"` "Step 2 of 4".
- Skip always visible on every step, 48px targets, Light/Dark tokens only, contrast ≥ 4.5:1, respects reduced motion.
- Urgent support: top of every step, "Call 988" (`tel:988`) and "Open Support" link. Tapping either marks welcome seen and closes it, so a person in crisis is never blocked.
- Android Back: treat as Skip (close + mark seen). Implementation: while open, push one history entry and close on `popstate`. **Needs Samsung check** — see risk R3.
- Any close path (Skip, Start exploring, Back, Escape, urgent link) marks seen. SHOW ME HOW = walk the 4 steps; START EXPLORING = close and stay on Now.

## 5. Welcome-seen flag
- localStorage key `nsh.welcome.seen` = `"1"`. Read only in `useEffect` (no hydration mismatch, no SSR access).
- Delete Everything already removes all `nsh.*`, so after wipe + reload the welcome shows again — matches "local-data reset". No wipe code change.
- On Android this is per installation (cleared by uninstall or Clear storage).

## 6. Impact on speed, privacy and protected features
- Startup: dialog code is lazy-loaded only when the flag is absent; returning users load only a few-line gate. Help page is its own route chunk. Estimated main bundle growth < 1 KB gzip.
- No network calls, no AI, no ElevenLabs, no Maps, no analytics, no database, no packages.
- AI consent, billing/subscriptions, timers, Listen, photos, rate limits: not touched or imported.
- Privacy: one new non-identifying local key; contains no personal data.

## 7. Tests
Automated (new `src/__tests__/welcome.test.tsx`, `help.test.tsx`):
- Shows when flag absent; hidden when present.
- Skip / Start exploring / Escape / urgent link each set the flag and close.
- 988 link is `tel:988` and present on every step; Support link goes to `/support`.
- Focus lands inside dialog; dialog has accessible name and description.
- `wipeEverything()` removes `nsh.welcome.seen` (extend `wipe.test.ts`).
- Help page: mailto is exactly `hello@nextsoberhourapp.com`; urgent block links to `/support`; Replay reopens welcome; no `<video>`/iframe.
- `TopBar` without `help` renders no Help link (protects other screens).
- Existing suite (412+) and typecheck must stay green; AI-payload and wipe tests unchanged.

Manual Samsung (Preview, Chrome; then installed app after publish):
1. Fresh: Clear site data → open → welcome appears once; reload → not shown.
2. Skip, Start exploring, Show me how through 4 steps.
3. Android Back while welcome open → closes, app does not exit, welcome not shown again.
4. Tap Call 988 from welcome → dialer opens; return → welcome gone.
5. TalkBack: title read first, steps announced, Skip reachable, focus not lost.
6. Large font (Settings → font size max): buttons not clipped, Skip visible.
7. Light and Dark: readable.
8. "?" on Now/Do/Support/You opens Help; Back returns to the same tab.
9. Help → Replay welcome works; email link opens mail app.
10. You → Delete Everything → welcome reappears.
11. Spot-check Listen, timer start, AI consent sheet still behave as before.

## 8. Reuse
`TopBar`, `Screen`, `AppLogo`, `ui/dialog`, `lucide-react` `HelpCircle`, existing `/support` page and 988 pattern, `wipeEverything()`. No duplicate crisis page or header.

## 9. Conflicts and unverified assumptions (decide before build)
- **R1 Existing Play users:** they have no flag, so after publish **every current user** sees the Welcome once. "First-time" wording conflicts with this. Option: skip it when `nsh.profile` already exists. Your call.
- **R2 New storage key:** earlier releases reported "no new `nsh.*` keys". This feature needs one; please confirm it's allowed.
- **R3 Android Back:** I couldn't verify how the installed app handles the hardware Back button (no back-button listener found in the web code; behavior comes from the WebView). History-based close must be tested on the phone; worst case Back exits the app with welcome still unseen (it would just show again next open).
- **R4 FAQs:** I'll write only from features I can see in code; I'll send you the FAQ text for approval before wiring, since it's user-facing copy.
- **R5 "?" placement:** you said "existing navigation screens"; I read this as the four tab screens only, not every sub-screen.
- **R6 Unpublished Preview:** publishing this also ships everything else waiting in Preview (earlier verdict: GO with manual checks).
- **R7 Welcome over Now:** it covers the 988 chip briefly; mitigated by the 988 button inside the welcome.

## Complexity
Low–moderate: ~4 new small files, 5 small edits, 2 test files. About one focused session plus Samsung checks.

## Recommendation
**PROCEED** — after you answer R1 (show to existing users or not) and R2 (allow the new local key). No implementation until you approve.
