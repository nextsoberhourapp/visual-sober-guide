# Performance plan, revised: measure before Speed Pass 1

This is a plan only. No code was changed and nothing is published. I measured a production build made in a separate copy of the project. Sizes are raw / gzip -9.

## A. Current build size table (client JavaScript)

| Chunk | Raw | Gzip | When it's requested |
|---|---|---|---|
| Entry (`index`: router, start runtime, zod, seroval, root, bottom nav) | 270 KB | 82.7 KB | Every app open |
| `react` | 182 KB | 56.3 KB | Every app open |
| `icons` (lucide) | 34 KB | 12.0 KB | Every app open |
| `query` | 24 KB | 8.0 KB | Every app open |
| Home route (`routes-`) | 7.7 KB | 2.5 KB | `/` |
| `visual` (shared cards) | 11.5 KB | 3.6 KB | Most screens |
| `pick` | 8.7 KB | 3.3 KB | `/pick` |
| `animals` | 15.4 KB | 5.4 KB | `/animals` |
| `confidence` | 10.7 KB | 3.9 KB | `/confidence` |
| `blueprint` | 8.2 KB | 3.1 KB | `/blueprint` |
| `nearby` | 11.7 KB | 4.0 KB | `/nearby` |
| `profile` | 10.1 KB | 3.3 KB | `/profile` |
| `moment` / `MomentResult` | 7.8 / 5.9 KB | 2.9 / 2.6 KB | `/moment`, then result |
| `drawer` (the vaul bottom sheet) | 67 KB | **20.7 KB** | Any screen that includes `AiChoiceSheet`: pick, animals, confidence, blueprint, moment result, faith |
| `SpiritualFlow` (includes scriptures + secular quotes) | 59 KB | 16.1 KB | Only when the faith flow opens |
| `client` (sign-in client) | 212 KB | 54.3 KB | Only if a stored session exists (`start.ts` loads it on demand) |
| `activity-images` / `ai-payload` / `drinks` | 10.1 / 6.9 / 4.9 KB | 2.6 / 2.7 / 1.7 KB | Screens that use them |
| CSS | 91 KB | 15.1 KB | Every app open |

## B. Verified bottlenecks
1. **The `drawer` chunk (20.7 KB gzip) loads before it's needed.** `AiChoiceSheet` imports it directly, so every AI screen downloads it when it opens. People who already made their AI choice never see the sheet. Of the chunks loaded when a screen opens, it's the biggest: about 5-6 times the size of the `pick` screen's own code.
2. Nothing else in the build is a clear bottleneck. The facts behind the earlier proposals no longer hold:
   - **Splitting the result sections:** the AI screens' chunks are only 3-5 KB gzip, and the result section is a small part of that. Splitting would save at most about 1-3 KB, add an extra request, and could make the first result appear *later*. **Dropped.**
   - **`scriptures` and `secular-quotes`:** they're only in the `SpiritualFlow` chunk, which already loads on demand. They aren't in any non-faith chunk. **No change.**
   - **Home photo imports:**
     - *Code cost:* the home chunk is 2.5 KB gzip, and photo imports are only file links. That cost is negligible.
     - *Image download cost:* one preloaded main photo (900 px WebP). The rest load only as they come near the screen. Not a bottleneck according to the code; real-device numbers are in section E.
   - **Preloading links:** `PhotoCard`, `ListCard`, `IconTile`, the TopBar back link, the Moment time links and the bottom menu already use `preload="intent"`. The only buttons without it are the in-card navigation buttons that use `navigate()` (FIND A VIEW/PLACE NEAR ME on `pick` and `MomentResult`). Their target, `nearby`, is only 4 KB gzip, so the benefit is tiny.

## C. Speed changes (only one has evidence)

**1. Load the bottom sheet only when the AI choice sheet must open** (the one change I recommend)
- **What people will notice:** returning users, who already made their AI choice, skip about 20.7 KB gzip, roughly 67 KB of code to parse, on every AI screen. On slow 4G that's about 0.1-0.3 s off the first open of each screen (to be measured).
- **How:** `AiChoiceSheet` loads its drawer parts on demand, only when it's the active host *and* consent is still undecided. While that part downloads, a small placeholder fills the sheet's place, so nothing jumps. Consent logic, wording, buttons, the dismiss = "no" rule, and the "no AI request until yes" rule all stay the same.
- **First-time users:** the sheet could appear up to one small request later (about 21 KB). To avoid that, start loading the sheet as soon as the screen sees consent is undecided, before it's needed.
- **Files:** `src/components/AiChoiceSheet.tsx`, plus a new test in `src/__tests__/ai-choice-sheet.test.ts`. It checks that the drawer code is loaded on demand, and that no AI request goes out while the sheet loads or is open.
- **Risk:** low. It touches the consent sheet, so the full consent tests and the 8-screen browser check from the host fix are re-run.
- **Before/after measurement:** chunk list for the `pick` screen in the build. A scripted phone run (390x844, slow 4G, empty cache) opening `/pick` with consent already "yes" and then with no saved consent, timing until the first card appears.

**2 and 3: no other change has evidence yet.** These measurements come first, and nothing is built from them unless they show a problem:
- **zod in the entry chunk:** `hour.tsx` uses zod to check the web address on the timer screen, which pulls zod into the startup code. Plan: measure how much of the 82.7 KB it accounts for, using a module size breakdown of the same separate build. Only if it's more than about 10 KB gzip, propose a hand-written check instead.
- **Fonts:** see section E.

## D. Already optimized / no change needed
- The sign-in client (54 KB gzip) loads only when a session exists (`start.ts`).
- Read-aloud button, disclaimer sheet, Moment result card, faith flow, Capacitor plugins, purchase plugin: all load on demand.
- Scriptures and quotes only load with the faith flow.
- Framework code is split into react, router, query and icons chunks.
- Photos are converted to right-sized WebP at build time, the home main photo is preloaded, and cards load lazily.
- Link preloading is already in place across the cards, the bottom menu and the time links.
- Root startup work runs after first paint (old saved-copy cleanup, throttled beta check, saved spots loaded on demand).
- React Query: no persistence. AI keeps results in memory for a limited time. Maps keeps nothing (`staleTime 0`, `gcTime 0`, `refetchOnMount "always"`).
- Voice: one POST per piece of text, no duplicate requests at the same time, nothing fetched ahead.

## E. Needs real-device measurement
Scripted phone-size run against a production build, measuring each kind of delay separately:
- **Code download and parse:** network timing for each script, plus long tasks on the main thread.
- **Images:** the main photo's timing and the paint of the largest image.
- **Profile load from the phone's storage:** time from first render to the profile being ready (`pick`, `nearby`, `moment`).
- **React rendering:** number of re-renders on `pick`, `nearby` and `moment` when the profile changes.
- **Server action round trip:** time to first byte for each server action call.
- **AI service delay:** reported separately; not an app bug.
- **Maps delay:** reported separately; includes Google's photo lookups.
- **Fonts:** measure the Google stylesheet request, the `fonts.gstatic` requests, and the text-swap moment (`display=swap` is set, so text shows immediately in a fallback font). Options to compare: leave as is, which is the default, or host the fonts ourselves later. The two preconnect hints already exist. No font change in Speed Pass 1 unless this run shows a visible problem.
- **Native Android/iOS startup:** measured on a real device.

## Preserved
AI consent behaviour, no saved query results, Maps zero-cache and privacy rules, Delete Everything order, voice privacy, billing, and all current features.
