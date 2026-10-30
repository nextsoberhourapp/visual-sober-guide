# Final Privacy Policy Consistency Fix (Preview only)

Wording only. No change to AI, consent, voice, Autoplay, timers, billing, storage or any behaviour. Not published.

## Files
- `src/routes/privacy-policy.tsx` (full Privacy Policy)
- `src/routes/privacy.tsx` ("How we handle your info"): one heading and one search-preview sentence
- `src/__tests__/privacy-wording.test.ts`: extend with checks for the new sentences and the absence of the old ones

## 1. Full policy: Timer records section
Current: "Timer records are deleted automatically after 30 days."
New: "A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup."

## 2. Full policy: Listen (read aloud) section
Current: "When you tap Listen, the text being read is sent through our server to ElevenLabs to make speech."
New (two lines):
- "When you tap Listen, the text being read is sent through our server to ElevenLabs to make speech."
- "If Autoplay is on, some screens read text aloud on their own, so that text is sent to ElevenLabs without tapping Listen. You can turn Autoplay off in the You tab."

The existing ElevenLabs retention line stays as is.

## 3. Full policy: Delete everything section
Current:
- "In the You tab, tap Delete everything on this device. It clears all app data on this phone, including your AI choice."
- "It does not remove server timer records right away. Those are deleted automatically after 30 days."

New:
- "In the You tab, tap Delete everything on this device. It removes the information Next Sober Hour saved on this phone, including your AI choice. It doesn't remove other apps' data or anything else on your phone."
- "It does not immediately remove server timer records. A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup."

## 4. Last updated
"October 18, 2026" becomes "October 29, 2026".

## 5. Short page: headings that say "only after a tap"
- Section heading "Sent only when you use a feature" becomes **"What is sent, and when"**. It's the only heading that says this, and the lines below it already mention Autoplay and timer records.
- Search-preview description "…what is sent when you tap, and how to erase it." becomes "…what is sent and when, and how to erase it."
- No other headings say this ("Saved on this phone", "Never", "Erase it anytime").

Separate note, not changed: the full policy's Find nearby line ("Only when you tap Find nearby…") is accurate, because Maps never runs on its own.

## Checks
Full test suite and type check. Nothing published.
