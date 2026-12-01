# Batch R3-T3: neutral icon instead of the stock placeholder portrait

## Baseline
Confirmed: HEAD is 56c7cf8 and the working tree is clean.

## Exact edits

### 1. src/components/visual.tsx (PhotoPicker only)
- Add `UserRound` to the existing lucide-react import (it already ships).
- Prop type: `fallback?: string` (optional).
- Inside the same `<button>` (same `relative overflow-hidden rounded-full` + `size`, same aria-label `Change {alt}`):
  - If `photo || fallback`: render the `<img src={photo || fallback} alt={alt} ...>` exactly as today.
  - Otherwise: `<span aria-hidden="true" data-testid="photo-picker-placeholder" className="flex size-full items-center justify-center bg-surface-2 text-muted-foreground"><UserRound className="size-1/2" /></span>`.
- Camera badge / busy spinner, "Remove photo" (only when `photo && onClear`), the error text, the hidden file input and `fileToSmallDataUrl` flow: unchanged.

### 2. src/routes/profile.tsx
- Remove `fallback={story}` from the profile PhotoPicker (line 154); `photo={p.photo}` stays.
- Remove `import story from "@/assets/story.jpg"` (line 34; no other use). `storyHome` import stays.

### 3. src/routes/stories.tsx
- a. Add-a-story PhotoPicker: remove `fallback={story}`; `photo={draft.photo}` stays.
- b. Saved story card: if `s.photo`, render `<img src={s.photo} alt="" loading="lazy" decoding="async" className="no-photo-lift h-44 w-full object-cover" />` (as today). Else render `<div aria-hidden="true" className="grad-calm flex h-44 w-full items-center justify-center"><UserRound className="size-12 text-muted-foreground" /></div>`. Scrim, name/line text, Edit/Delete, SpeakButton unchanged.
- c. Empty state: replace the `<img src={story} alt="An empty chair...">` with `<div aria-hidden="true" className="grad-calm flex h-52 w-full items-center justify-center"><Quote className="size-12 text-muted-foreground" /></div>`. Same section, rounded-3xl, scrim, "No stories yet. Add the first one." and the line below. The old alt text goes away.
- d. Add `UserRound`, `Quote` to the existing lucide-react import; remove `import story from "@/assets/story.jpg"`.

story.jpg stays in the repo. No asset, storage, photo.ts, migration or package change.

## Tests
New `src/__tests__/no-stock-portrait-r3t3.test.tsx`:
1. PhotoPicker, no photo and no fallback: renders no `<img>`, renders the placeholder icon, button keeps aria-label "Change your photo", camera badge present, no "Remove photo".
2. PhotoPicker with photo + onClear: `<img src={photo}>` and "Remove photo" shown.
3. PhotoPicker with fallback and no photo (other callers): `<img src={fallback}>`, no "Remove photo".
4. profile.tsx and stories.tsx contain no `story.jpg` import or `fallback={story}`.
5. Saved photos still passed through: profile.tsx has `photo={p.photo}`; stories.tsx has `photo={draft.photo}` and `src={s.photo}` with `no-photo-lift`.
6. stories.tsx empty state and no-photo card use `grad-calm` with `h-52` / `h-44`; the "empty chair" alt text is gone.

Updated existing test:
- `src/__tests__/batch-c2.test.ts` test 6: the stories line changes from `src={s.photo || story}` to `src={s.photo}` followed by `className="no-photo-lift `. (Test 5 in that file only checks its own historic commit range; untouched.)

## Changed files
- src/components/visual.tsx
- src/routes/profile.tsx
- src/routes/stories.tsx
- src/__tests__/no-stock-portrait-r3t3.test.tsx (new)
- src/__tests__/batch-c2.test.ts (one assertion)

## Acceptance
Only these files change; all tests pass; full suite and type check pass (timeouts named); heights h-44/h-52 and picker `size` unchanged; nothing published, merged or built for Android.

## Risks
- None blocking. Icon colour on grad-calm in Dark mode is checked by screenshot, not by test.
