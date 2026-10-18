# Five wording corrections to the privacy pages

Only these two files change: `src/routes/privacy-policy.tsx` and `src/routes/privacy.tsx`. No redesign. Nothing gets published, deployed, or built.

Fact check: the Guide limit of 3 messages matches the app's code (at most: previous user message, previous Guide reply, current user message).

## /privacy-policy
1. AI section (line 62): replace "and for Guide your last few typed messages." with "and for Guide up to the last 3 messages needed for context: your current message and, when applicable, your previous message and the previous Guide reply."
2. Listen section (line 73): replace with "We send the audio with no-store and no-cache instructions to prevent persistent caching. The app may keep a temporary replay copy in memory while it remains open." Keep the ElevenLabs logging sentence as it is.
3. Fonts section (line 119): replace with "The app currently loads Sora and Manrope from Google Fonts at runtime. When those font files are requested, Google receives normal network information such as your IP address."
4. Erase section (line 129): remove "Deleting the app also removes the data saved on your phone."

## /privacy
5. "We don't store them." becomes "We don't store those coordinates in the app database." and "No account required" becomes "Ordinary users do not need an account."

Everything else stays the same, including the 18+ wording, 30-day retention, AI consent, redaction limits, location, provider disclosures, and no ads/selling. Once the edits are made, show the final text of both pages and stop.
