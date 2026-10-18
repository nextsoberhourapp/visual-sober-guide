# Rewrite both privacy pages from the confirmed facts (draft, no publish)

## Files that change
- `src/routes/privacy-policy.tsx`: the full Privacy Policy.
- `src/routes/privacy.tsx`: the short summary users reach from Home and You. Its facts are corrected and it gets a link to the full policy using the existing button style.

Nothing else changes: no redesign, AI behavior, database, timer retention, billing, packages, Android, Play Console or Terms. Nothing is published.

## Current Terms age wording (`src/routes/terms.tsx` line 35)
"Made by the app owner, for adults 18+." This matches 18+. The only conflict is the current policy's "not intended for anyone under 13". The Play Console target audience is OWNER MUST CHECK. The draft uses 18+ and is NOT READY TO PUBLISH until Play Console matches.

## Full policy sections
1. **Intro.** Most details stay on your phone.
2. **Saved on this phone.** Saved copies of your name, photo, setup choices, triggers, interests, faith choices, trusted contacts, spots, favorites, wins and your AI choice. If you turn AI on and use an AI feature, copies of certain selected choices are sent for that one request. Trusted contacts stay on the phone and are used there only to hide their names from Guide text.
3. **AI ideas and Guide (only after you choose "Use AI ideas").**
   - Can be turned off in You.
   - What's sent: the button choices for that screen, faith details only for Faith readings, the Confidence goal, and for Guide your last few typed messages.
   - We don't attach your saved name, photo or trusted-contact list.
   - Before Guide text is sent, the app tries to replace standard email addresses, phone numbers and names saved as trusted contacts. This lowers risk but isn't a guarantee: other names, nicknames, misspellings or identifying details you type may remain. Avoid typing anything you don't want processed by the AI service.
   - Processed by Lovable (Lovable AI Gateway) and the AI model provider it uses, under their applicable terms and privacy practices.
4. **Listen.** The text being read goes through our server to ElevenLabs to make speech. We tell your device not to store the audio. The app may keep a replay copy in memory while it stays open. ElevenLabs may keep or log requests under its settings and terms.
5. **Find nearby.** Only when you tap it: your exact latitude/longitude and the search term go through our server to Google Maps Platform. We don't store them in our database. Google may process or log requests under its terms.
6. **Timer records.** What's recorded: the message shown, activity name, timer length, whether it finished and the next step chosen. These records don't contain a name, email address, account ID or device ID. Each timer gets a new random session ID that isn't reused. Records may be recovery-related by context and are deleted automatically after 30 days. Delete everything on this device doesn't remove them right away; they expire under the 30-day rule. Separate hosting and request logs may exist and are handled separately.
7. **Payments.** Android Plus is handled by Google Play and checked through our server using the purchase token. The Founding Supporter payment is handled by Stripe; the app never receives your full card number. "If in-app purchases are offered through Apple's App Store, Apple processes those purchases."
8. **Accounts, ads and selling.** Next Sober Hour does not require ordinary users to create an account. No ads in the app, no ad tracking, and we don't sell your information.
9. **Fonts and hosting.** The app currently loads the Sora and Manrope fonts from Google Fonts each time it opens, so Google receives normal network information such as your IP address. Our hosting and database provider (Lovable Cloud) also receives normal web requests.
10. **Erase.** Delete everything on this device clears all app data on the phone, including your AI choice. Server timer records follow section 6.
11. **Age.** For adults 18+. (Draft flag: NOT READY TO PUBLISH until Play Console matches.)
12. **Contact.** hello@nextsoberhourapp.com, the same address as the Terms.
13. **Changes.** New "Last updated" date.

No made-up retention periods for any provider.

## Short `/privacy` page
The same four cards with corrected lines: AI is off until chosen, exact location for Find nearby, ElevenLabs for Listen, timer records kept 30 days, Delete everything clears the phone only. Plus a "Read the full Privacy Policy" button to `/privacy-policy`.

## Technical notes
- Text-only edits inside the existing `sections`/`blocks` arrays. Existing icons are reused; one or two more lucide icons may be imported for new cards.
- `LAST_UPDATED` changes to the edit date. The canonical, og:url and URL constant become `https://www.nextsoberhourapp.com/privacy-policy`. The head descriptions are updated to match.
