# /pick speed fix — revised plan (Preview only)

Start version: b2fc55c / 8e1588a (report notes only). F1b and F2 are not touched.

## What the Samsung recording shows (8.5 s, Chrome, Dark mode, live website)

```text
0.0–1.0 s  Home; tap "Find me something to do".
1.0 s      Page open, big card is an empty dark box (photo not shown yet).
1.5–3.5 s  "AI ideas & Guide" panel slides up and dims the page.
~3.5 s     Choice tapped; panel closes; photo visible.
3.5–6.0 s  "Finding your adventure" badge on the card.
```

## 1. First card photo: eager, high priority, no first fade

- In the /pick page only, the first big card's `Pic` gets `loading="eager"` and `fetchPriority="high"` (Pic already supports both, so Pic doesn't change for this).
- The fade (`animate-card-swap`) is skipped only for the very first card shown when the page opens. A one-time flag turns off after the first change of card, batch or category. After that, every card change animates as today, **including coming back to card 1**.

## 2. AI panel code: already lazy — nothing to change

Checked: `AiChoiceDrawer` is loaded with `React.lazy` only in `AiChoiceSheet.tsx`, and only after the panel first opens. The only other drawer user, `DisclaimerSheet`, is also lazy (in `visual.tsx`, opened only by tapping "Read the disclaimer"). No other file imports the drawer or vaul. The ~20 KB I saw is the panel loading because it opens ~0.5 s after the page for first-time users. **No change here.** My earlier "fix 3" is dropped.

## 3. Show the first AI choice panel after the first photo (max 1.5 s)

**What opens it today:** /pick's AI query starts as soon as the profile is read. Its `queryFn` calls `withAiConsent` → `ensureAiConsent`. With no stored choice, that sets the shared `sheetOpen` flag, and `AiChoiceHost` (via `useAiSheetHost`) shows the panel.

**What changes (pick.tsx only):** the AI query waits for a new `firstCardShown` flag before it starts (`enabled: ready && firstCardShown`). The flag turns on at whichever comes first:
- the first card's photo finished loading;
- the photo failed to load (treated as shown, so a broken photo never blocks anything);
- the first card is the calm teal card (no photo) → on immediately;
- 1.5 s have passed (hard cap);
- **returning users who already chose** "Use AI ideas" or "Use built-in ideas" → on immediately, no delay at all. Their AI request starts exactly as fast as today.

**What does not change:** `ai-consent.ts`, `withAiConsent`, `ensureAiConsent`, `AiChoiceSheet`/`AiChoiceHost`, the wording, both buttons, "dismiss" behavior, the abort behavior (leaving the page still closes the panel and sends nothing), the late-reply drop, the AI-off rules. No AI request is ever sent before a choice. Built-in ideas show immediately, exactly as now, in the same order.

## 4. Files that would change

- `src/routes/pick.tsx` — first-card `loading`/`fetchPriority`, one-time no-fade flag, `firstCardShown` flag + `enabled` gate.
- `src/__tests__/pick-speed.test.ts` — new tests.

**No change to Pic.** Instead of adding an `onLoad` callback to Pic, pick.tsx watches the same photo with a small in-memory image check (`new Image()` with the same address; the browser reuses the single download). It sets the flag on load or error, with the 1.5 s timer as backup, and cleans up when leaving the page.

## 5. Targets, tests, rollback

**Targets** (slowed phone test as before, plus Light/Dark at 412x915 and 1280x800):

| Measure | Before | Target after |
|---|---|---|
| Big photo visible after tap (phone) | ~200 ms median, gray box first | ≤ 200 ms, no gray/empty box frame |
| AI panel appears (first-time user) | ~500 ms, over an empty card | after photo is on screen, never later than 1.5 s |
| AI request start (returning "yes" user) | immediate | immediate (unchanged) |
| Built-in ideas shown | immediate | immediate (unchanged) |

**Tests:**
- First card photo is eager + high priority.
- No fade on the first card only; fade returns after a card change, including back to card 1.
- With no stored choice, the AI query doesn't start before the photo loads or 1.5 s, then starts and the panel appears.
- Photo error, calm teal card, and stored "yes"/"no" → no wait.
- No AI request before a choice; leaving the page during the wait sends nothing.
- All existing consent tests (`ai-consent`, `ai-consent-host`, `ai-choice-sheet`) and the full suite pass; type check clean.

**Roll back (restore pick.tsx to the start version) if:**
- any consent test fails;
- an AI request is seen before a choice;
- the panel fails to appear for a first-time user within 2 s;
- a returning user's AI ideas arrive later than before;
- the ideas shown or their order differ from before.

Not done: no publish, merge or Android build.
