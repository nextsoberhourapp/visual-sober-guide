# Privacy Code Batch 1 — Plan

Preview only. No publishing, no package changes, no provider, Maps, billing, wording, database or native changes.

## 1. Confirmed root causes

**Issue 1 — AI results saved on the phone**
- `__root.tsx` wraps the app in `PersistQueryClientProvider`, using `queryPersister` (localStorage key `nsh.query-cache`, max age 1 hour) and the filter `shouldPersistQuery`.
- `PERSISTED_KEYS` contains exactly these 8 keys: adventures, blueprint-plan, moment, faith, animals, game-plan, confidence-challenge, confidence-help.
- **All 8 are AI queries. No non-AI query is saved.** Maps keys are already excluded, and Guide and voice are not queries.
- So no saved query is justified, and an allowlist would have nothing in it. **The smallest fix is to turn query saving off entirely**, not to shrink the list.

**Issue 2 — Delete Everything is incomplete**
- `wipeEverything()` only removes `nsh.*` keys from storage.
- Profile also calls `resetAiConsentMemory()` and resets some on-screen state.
- These stay behind:
  - The in-memory query cache. Today the saver could write it back to `nsh.query-cache` within its 1-second throttle.
  - The voice module's `cache` (text -> audio link), its in-flight requests, and the current audio. None of the audio links are ever released.

**Issue 3 — Contact name sent to ElevenLabs**
- `blueprint.tsx` passes `person` (the first contact with a phone number) into `buildPlanText`.
- That produces "If it gets loud, text {name}." and the text goes straight to `/api/voice`.
- The Blueprint screen does not display that sentence anywhere else. It exists only for read-aloud.

**Issue 4 — Late AI replies**
- `withAiConsent` checks consent only before the request.
- React Query passes its cancel signal to the server call. When a query is cancelled or its screen goes away, the browser request is aborted and the late result is thrown away.
- Two gaps remain:
  - **Turning AI off** changes the query key (`ai-on` -> `ai-off`). The old `ai-on` request is left running, and its reply is still stored in memory under the old key.
  - **Delete Everything** today does not cancel anything.
- Nothing in the browser can stop work already on the server or at the provider, and no wording will claim it can.

## 2. Files that would change

- `src/routes/__root.tsx` — swap `PersistQueryClientProvider` for the plain `QueryClientProvider`, drop the Maps-restore `onSuccess`, and run a one-time purge on load.
- `src/lib/query-persist.ts` — reduced to `purgeStoredQueryCache()`, which removes `nsh.query-cache`. The persister, `PERSISTED_KEYS`, `persistMaxAge` and `shouldPersistQuery` are deleted.
- `src/lib/maps-query.ts` — `dropRestoredMapsQueries` becomes unused and is removed. `MAPS_QUERY_KEYS` and `mapsQueryOptions` stay.
- `src/lib/ai-consent.ts`:
  - add an `aiEpoch` counter, bumped by `turnAiOff()`, `resetAiConsentMemory()` and the new `revokeAiConsentForWipe()`
  - make `withAiConsent` drop a reply that comes back after a revoke
  - add an `AI_QUERY_KEYS` list
- `src/lib/wipe.ts` — add `wipeSession(queryClient)`, which runs the ordered steps below. `wipeEverything()` stays as the storage step.
- `src/lib/voice.ts`:
  - add a `voiceGen` counter and `clearVoiceCache()`, guarded so a late fetch cannot add to the cache again
  - add a narrow `speakableText()` that removes only emails and phone numbers
- `src/lib/plan-text.ts` — the spoken line becomes "If it gets loud, text your trusted person." It stays "Pick a safe person to text." when nobody is saved.
- `src/routes/blueprint.tsx` — only passes a yes/no for whether a person is saved, so the name never enters the spoken text.
- `src/routes/profile.tsx`:
  - the Delete Everything button calls `wipeSession(qc)`, then reloads the page
  - the AI-off button also cancels and removes AI queries
- Tests: `src/__tests__/wipe.test.ts`, `plan-text.test.ts`, `voice.test.ts` and `maps-cache.test.ts` are updated. New: `src/__tests__/privacy-batch1.test.ts`.

## 3. Smallest implementation

**Issue 1**
- Use the plain `QueryClientProvider` with the same `queryClient`. All in-memory caching, stale times and Maps zero-cache options stay as they are.
- On first load, `purgeStoredQueryCache()` removes `nsh.query-cache`. It runs every time the app opens, which is harmless, so no version flag is needed.
- Nothing writes `nsh.query-cache` after this.
- The package stays installed but unused; removing it would be a package change.

**Issue 2 — `wipeSession(qc)`, in this order**
1. **Revoke consent first, in one step:** a new `revokeAiConsentForWipe()` in `ai-consent.ts`:
   - removes the stored `nsh.ai-consent` key, so `readAiConsent()` returns unanswered, never "yes"
   - bumps `aiEpoch`
   - settles all waiters as "off", hiding the sheet

   `resetAiConsentMemory()` alone does not do this: it only settles in-memory waiters and leaves a stored "yes" in place. That is why the key must be removed before any query is touched. Consent ends up unanswered, not "no", so after the reload the person is asked again.
2. Cancel running queries with `qc.cancelQueries()`, which aborts them in the browser.
3. Empty the in-memory cache with `qc.clear()`.
4. Run `clearVoiceCache()` (details under Issue 3).
5. Run `wipeEverything()`, which removes the remaining `nsh.*` storage.
6. Run `purgeStoredQueryCache()` again as a safety net. With persistence gone, no pending saver can write it back.
7. Reload with `window.location.reload()`.

**Why reload:** it is the only way to be sure no mounted screen keeps sensitive state of its own. Examples are Guide messages, Moment answers, Faith flow steps, open AI choice sheets, and closures holding old replies. It also stops a screen that reacts to the emptied cache from refetching.
- Step 1 runs before anything else. Any refetch triggered by steps 2–3 reaches `withAiConsent`, finds no stored "yes", and sends nothing. While the sheet waits for an answer, the reload ends it.
- No location is requested: location only happens when the person taps USE MY LOCATION, and the reload starts with no saved coordinates.
- The phone app loads the live site, so a reload is safe there too.
- Only `nsh.*` keys are touched.

**Voice clearing: `clearVoiceCache()`**
- A module-level `voiceGen` counter is added to `voice.ts`, and `fetchClip` records it when it starts.
- `clearVoiceCache()`:
  - adds 1 to `voiceGen`
  - stops and releases the current audio
  - aborts the current fetch and clears in-flight requests
  - releases every cached audio link and empties the cache
- In `fetchClip`, if `voiceGen` changed while the request was out, the late reply is thrown away:
  - if an audio link was already created, it is released immediately
  - the clip is never cached
  - it is never played: `fetchClip` throws an abort-style error that `speak()` already treats as silent

**Issue 3 — fix Blueprint at the source, plus a narrow email/phone check**
- The guaranteed fix is in `buildPlanText`: the saved contact's name is never placed into the Blueprint spoken text. It says "If it gets loud, text your trusted person."
- No general replacement of saved contact names in voice text. Ordinary content can legitimately contain words like "Grace", and Stories intentionally read author names. The Guide already reduces saved contact names itself before anything is sent to AI.
- A narrow `speakableText()` in `voice.ts`, run just before the POST, removes only:
  - email-shaped words
  - phone-shaped runs of 7 or more digits

  It uses the same patterns as `redactText`, but with no contact names. Everything else passes through byte-identical.
- Provider-side data keeping remains unresolved.
- Provider-side data keeping remains unresolved.

**Issue 4**
- In `withAiConsent`, record the epoch at the start. After `run()` comes back, if any of these is true, return the "off" value instead of the reply:
  - the signal was aborted
  - the epoch changed
  - `readAiConsent()` is no longer "yes"
- The "off" value is never shown as AI content, and `aiStaleTime` already makes it instantly stale.
- Profile's AI-off button also cancels and removes AI queries (keys in `AI_QUERY_KEYS`), so no old `ai-on` reply stays in memory.

## 4. Tests (Vitest, all network and AI calls mocked)

**A. Saving AI results**
- Root no longer uses `PersistQueryClientProvider`, and no code writes `nsh.query-cache`. Checked by reading the code.
- `purgeStoredQueryCache()` removes an existing `nsh.query-cache` that contains seeded adventures and moment entries, and leaves other `nsh.*` and non-NSH keys alone.
- After a simulated reload (fresh QueryClient plus purge), no adventures, moment or confidence data is in the cache or in storage.
- Maps keys still use `staleTime` 0, `gcTime` 0 and `refetchOnMount: "always"`, and are never written.

**B. Delete Everything**
- These are seeded first, and `wipeSession` removes them:
  - an in-memory AI query (`qc.getQueryData` returns undefined afterwards)
  - a stored `nsh.query-cache`
  - `nsh.ai-consent` (consent is back to unanswered, not "no", and no waiters remain)
- **Consent gate during the wipe:** stored consent starts as "yes".
  - A mocked AI request is attempted from inside the wipe, through a `cancelQueries`/`clear` spy that tries `withAiConsent` the moment step 2 begins.
  - It returns "off", and the mocked server function is called 0 times.
- The voice cache is empty afterwards, and the audio link release (`URL.revokeObjectURL`) is called once for each cached clip.
- After `wipeSession`, nothing writes `nsh.query-cache`, even after the old 1-second throttle has passed.
- A spy shows no AI server function call and no location call during the wipe.
- The order is checked: consent revoked, then cancel, then clear, then voice, then storage, then reload (reload is mocked).

**C. Voice**
- `buildPlanText` with a saved person gives "If it gets loud, text your trusted person." With nobody saved it gives "Pick a safe person to text."
- The mocked `/api/voice` POST body for Blueprint never contains the seeded contact name "Jess".
- Names are not rewritten in general:
  - a faith line containing "Grace" reaches the POST body as "Grace", even when "Grace" is a saved contact
  - a Story line ending "— Marcus" reaches it unchanged
- `speakableText()`:
  - removes an email address and a 10-digit phone number
  - returns ordinary text byte-identical
- **Late voice fetch:**
  1. Start a mocked fetch.
  2. Call `clearVoiceCache()`.
  3. Resolve the old fetch.
  4. Check that the cache is still empty, that `URL.revokeObjectURL` was called on the late audio link, and that `Audio` was never constructed or played.
- The Blueprint screen still shows the contact's call and text options the same way it does today.

**D. Late replies**
- A reply that arrives after the signal was aborted comes back "off". It is not shown and not stored as AI data.
- A reply that arrives after `turnAiOff()` comes back "off".
- A reply that arrives after `resetAiConsentMemory()` comes back "off".
- After the AI-off button, no `ai-on` AI query is left in the cache.

Then the full existing suite is run.

## 5. Regression risks

- Ideas no longer survive a page reload, so a reload asks the AI again (with consent). This is intended. In-memory caching within a visit is unchanged.
- The page reload after Delete Everything is a visible, brief flash.
- Turning AI off drops ideas already on screen. They are replaced by the existing built-in ideas or the "off" state.
- `speakableText` only removes email addresses and phone-shaped runs of 7 or more digits. Spoken text that legitimately contains a long digit run, such as a phone number on purpose, would lose it. No current spoken screen does this deliberately.
- Wipe step 1 briefly sets consent to unanswered before everything is cleared. If the page reload fails, the next AI screen shows the choice sheet again. Nothing is sent without a fresh "yes".

## 6. Parts of the request that are unnecessary or inaccurate

- **"Stop or cancel any pending persistence write"**: once persistence is removed, no write can be pending, so no separate step is needed.
- **"Explicit safe allowlist"**: no non-AI query needs saving, so an allowlist would be empty. Persistence is removed instead.
- **Maps "remains non-persisted"**: this is already true, and stays true trivially once nothing is saved. The Maps-restore cleanup becomes dead code and is removed.
- **Blueprint "displayed data unchanged"**: the contact name appears only in the spoken text, never on screen. So the visible screen does not change.
- **Issue 4 cancel behavior**: React Query already cancels queries when their screen goes away. The real gaps are turning AI off (the key change leaves the old request running) and Delete Everything.
