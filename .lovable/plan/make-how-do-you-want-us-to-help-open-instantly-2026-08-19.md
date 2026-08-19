# Make "How do you want us to help?" open instantly

Only the check-in screen (`/moment`) changes. Same layout, wording, colors, icons, buttons, AI, voice and flow.

## What's slowing it down

The screen's four choices are plain buttons — they are fast to draw. The delay comes from everything the page pulls in *before* it can draw anything:

- The screen loads the whole spiritual result experience (with 16 photos attached to it) even though that content only appears after the last tap.
- It loads the shared activity photo set (10 more photos) just to have images ready for the result card.
- It loads the AI and voice code up front as part of the same bundle.

So the phone downloads the entire end-of-flow experience before showing the first question.

## The fix

1. Split the result part of the screen (spiritual flow, result deck, AI call, voice button) into a piece that loads separately, after the questions are already on screen. The question steps ship in a tiny bundle that paints immediately.
2. Load the result photos only when the result screen is actually reached, instead of at page open.
3. Warm the result piece quietly in the background once the user taps their first answer, so by the time they reach the end it is already there — no extra wait added to the flow.
4. Read the saved profile once from local storage and reuse it, instead of re-reading it on each answer.
5. Keep the existing AI result caching so the same set of answers never re-asks the AI.
6. Preload the `/moment` screen from the previous step's link so it's fetched before the tap.
7. If the personalized content still needs time, the existing loading message shows — the page never freezes.

## Test

On a phone-sized browser: open the flow, confirm the four choices appear right away and respond instantly on tap, confirm the result card and voice still work after selecting, and confirm no console errors.

## Technical notes

- Extract the `done` result branch of `src/routes/moment.tsx` (result deck + `SpiritualFlow` + `generateAdventures` query + `SpeakButton`) into `src/components/MomentResult.tsx`, rendered via `React.lazy` inside `<Suspense fallback={<LoadingMessage />}>`.
- Move `categoryImages`/`rankedFor` image use into that lazy child so `src/lib/profile.ts`'s static image imports leave the question-step chunk (question steps import only types/`timeOptions`).
- Prefetch the lazy chunk on first answer via the component's dynamic `import()`.
- Hoist `loadProfile()` into a single `useEffect` + `useRef` and drop the repeat `loadProfile()` inside `answer()`.
- Add `preload="intent"` on the links that navigate to `/moment`.
- No changes to prompts, query keys, `staleTime`, voice endpoints, styling, or any other route.
