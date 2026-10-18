# Rewrite the Privacy Policy from the confirmed facts

Only the `/privacy-policy` page text changes. Nothing is published until you approve that separately. App behavior, billing, Android, Play Console and packages stay as they are.

## Sections (same look: cards with icons, plain words)
1. **Intro**: one line. The app is built so most of your details stay on your phone.
2. **Stays on this phone**: name, photo, setup choices, triggers, trusted contacts, saved spots, favorites, wins, your AI on/off choice. Kept in the app's own storage on your device.
3. **AI ideas and Guide (only if you turn AI on)**:
   - AI is off until you choose "Use AI ideas", and you can turn it off in You.
   - Sent when AI is on: the button choices for that screen (for example time, energy, budget, place, urge level, whether alcohol is nearby, support tone, triggers, interests), faith tradition and reading style for Faith readings only, the Confidence goal, and for Guide your last few typed messages.
   - Removed before sending: email addresses, phone numbers, and names you saved as trusted contacts. Other names or details you type are not removed, so avoid typing anything you don't want shared.
   - Never sent: your saved name, photo, contacts list or phone numbers.
   - Processed by the Lovable AI Gateway and the AI model provider it uses. Provider retention wording stays general ("under their own terms") until their written answers arrive.
4. **Read aloud (Listen)**: the words on screen go to ElevenLabs to make audio. The app tells your phone not to store the audio, but ElevenLabs may keep request logs under its own terms.
5. **Find nearby**: only when you tap it, your exact location and a search word go to Google Maps Platform through our server. We don't save them. Google may log requests under its own terms.
6. **Timer records**: the factual wording you approved: what's recorded, no name/email/account ID/device ID in that record, new random ID per timer, deleted after 30 days.
7. **Payments**: Android Plus is handled by Google Play and verified on our server using the purchase token. iPhone purchases are handled by the App Store. The Founding Supporter contribution is handled on Stripe. Card details never reach the app.
8. **Fonts and hosting**: the app loads fonts from Google Fonts, and our hosting receives normal web requests, so both see your device's internet address.
9. **Never**: no ads, no ad tracking, no selling of your information, no user accounts.
10. **Erase**: Delete everything on this device clears everything on the phone, including the AI choice. Timer records on our server can't be tied to you, so they expire on their own after 30 days.
11. **Children**: not for anyone under 18. Your earlier wording said under 13; this changes it because this is a recovery app. Confirm or keep 13.
12. **Contact**: hello@nextsoberhourapp.com (same as Terms).
13. **Changes**: new "Last updated" date.

## Technical notes
- Edit only `src/routes/privacy-policy.tsx`: the section text, `LAST_UPDATED`, the description, and the canonical/og URL changed to `https://www.nextsoberhourapp.com/privacy-policy`.
- The short `/privacy` summary page has the same out-of-date lines (for example "approximate location"). It is left as it is unless you add it.
- No legal-compliance claims. This is not legal advice.

## Open items to confirm before publishing
- Age: 18 or 13.
- Whether to also fix the short `/privacy` page.
- Written answers from Lovable (sensitive data, training) and the ElevenLabs Data Use setting, which may change sections 3 and 4.
