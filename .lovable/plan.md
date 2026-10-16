# Privacy Policy corrections — draft only

Scope: one page, the Privacy Policy (`src/routes/privacy-policy.tsx`). It keeps the same layout, icons and section cards; only the wording changes. The audit findings stay exactly as they were. No changes to AI, Maps, voice, billing, Android backup, Play Console or any feature. Nothing is edited until you approve.

## 1–3. What the policy says now, what the app does, and the gaps

| # | Current wording | What the app actually does | Problem |
|---|---|---|---|
| A | "Stays on this phone … We do not hold a copy." | Stays true for name, photo, contacts, stories, notes, spots and wins. The app also keeps a 1-hour cache of generated ideas and nearby results, a tester code and a Plus status on the device | Incomplete: the cache and the Plus/tester status aren't listed. Android may include app storage in the phone's own Google backup, and the policy doesn't say so |
| B | "Activity ideas: your short choices (time, energy, alone or with people) are sent…" | The AI receives time, energy, **mood**, body/mobility, budget, alone/with people, **interests**, **triggers**, liked/skipped ideas, **faith tradition and reading style**, **what drinking or using used to help with**, **intimacy focus** (Confidence), pet/place/vibe (Animals). This goes to the Lovable AI Gateway, then Google Gemini | **Too narrow.** Recovery-related and faith information isn't disclosed, and neither are the processor names |
| C | (none) | The Guide chat sends the last 10 typed messages to the same AI | **Omission** |
| D | "Find nearby: your approximate location is used for that one search and is not saved." | The exact GPS position from the phone plus the search words go to Google Maps Platform (Places); the app doesn't save or log them | **Inaccurate** ("approximate"), and Google isn't named |
| E | "Listen: the words on the card are sent so they can be read aloud." | Card text (including stories and notes if read aloud) goes to ElevenLabs; the audio may be cached for up to 24 hours | Processor not named; the audio cache isn't mentioned |
| F | "We keep only anonymous counts of which screens are used…" | The server stores timer events: a random ID made new for each timer, the encouraging message shown, the activity title, minutes, and how the timer ended. No name, device ID, account or location | **Inaccurate**: it isn't screen counts. Retention isn't stated |
| G | (none) | Error reports (error message and technical trace) go to the hosting provider so problems can be fixed | **Omission** |
| H | Payments: Stripe only | Android Plus is bought through **Google Play**; the server sends the purchase token to Google to confirm it's active and keeps nothing | **Omission** (Google Play billing) |
| I | (none) | Tester codes are checked on the server against the tester list | **Omission** (minor) |
| J | "Erase everything … the app starts clean again." "Deleting the app also removes them." | Clears only what's on this phone. It does not remove anonymous timer events, provider logs, a Google backup copy, or a Google Play subscription | **Too broad** |
| K | "No account and no password" | True for users (the owner sign-in is admin-only) | Fine |
| L | Canonical link `visual-sober-guide.lovable.app` | Live site is `www.nextsoberhourapp.com` | Wrong address |
| M | No contact method beyond "Support page" | Google Play expects a way to contact the developer about privacy | Add contact wording (placeholder below — you need to supply the real email) |

## 4–9. Proposed replacement wording

**Intro**
Sobriety is private. Next Sober Hour has no accounts. Your personal details are kept on your phone. Some features send limited information to trusted service providers, and only when you use those features. This page explains exactly what is sent and where.

**Stays on this phone**
- Your name and photo
- Your mood, energy, triggers, faith and setup choices
- Trusted contacts and their phone numbers
- Saved spots, drink favorites, notes and stories
- Hours you protected and activities you finished
- Recent activity ideas and nearby results, saved for up to one hour so they load faster
- Your tester code and Plus status, if you have them

This information lives in the app's storage on your device. We do not keep a copy on our servers. Your phone's own backup (for example, a Google account backup on Android) may include it, depending on your phone settings.

**Sent to our AI provider when you ask for ideas**
When you ask for activity ideas, faith or quiet moments, confidence challenges or animal ideas, we send what you chose to the Lovable AI Gateway, which uses Google Gemini to write the suggestions. Depending on the screen, this can include:
- Time available, energy, mood, body and movement, budget, and alone or with people
- Your interests, your triggers, and ideas you liked or skipped
- Your faith tradition and reading style, if you turned faith on
- On Confidence: what drinking or using used to help you do, and an intimacy focus if you choose one
- On Animals: whether you have a pet and where you are (home or out)

Some of this relates to your recovery. Your name, photo, contacts and location are never included. Next Sober Hour does not store these requests. The providers handle them under their own terms.

**Guide chat**
Your recent Guide messages, up to the last 10, are sent to the same AI provider so it can reply. They aren't saved by Next Sober Hour. Please don't type names, phone numbers or other personal details.

**Find nearby**
When you tap Find nearby, your phone's precise location and your search words are sent to Google Maps Platform to find places around you. Next Sober Hour does not save or log your location. Google handles the request under its own privacy policy. Opening a place uses the Google Maps app or website.

**Listen (read aloud)**
When you tap Listen, the text on screen (including a story or note if you choose to hear it) is sent to ElevenLabs to create the audio. We don't save the text. The audio may be kept in short-term caches for up to 24 hours so it plays faster.

**Call, Text or Share**
These use your phone's own apps. Next Sober Hour doesn't see or keep the conversation.

**Anonymous usage counts**
When a timer starts and ends, our server records the encouraging message shown, the activity name, the minutes, and how the timer ended. Each timer gets a new random ID. Nothing ties these records to you: no name, account, device ID or location. We use them only to improve the messages.

**Error reports**
If something breaks, our hosting provider receives a technical error report so we can fix it. Error reports don't include your profile, contacts or stories.

**Payments**
- On Android, Next Sober Hour Plus is bought and managed through Google Play. To confirm your subscription, our server sends the purchase receipt to Google and receives back only whether it is active, the plan and the end date. We don't store your receipt, card or Google account details.
- The $10 Founding Supporter contribution is handled on Stripe's secure page. Card details never reach this app.
- Google and Stripe handle payments under their own privacy policies. Cancel a subscription in Google Play, under Subscriptions.

**Never collected or sold**
- No accounts or passwords for users
- No advertising and no ad tracking
- We never sell or rent your information
- We don't use your information for anything other than running these features

**Deleting your information**
- **On this phone:** go to the You tab and tap Delete everything on this device. This removes everything the app saved on this phone. Uninstalling the app does the same.
- **What deleting does not remove:** anonymous timer counts on our server (they can't be linked to you, so we can't find "yours"); requests already handled by the AI, maps or voice providers, which follow their own retention rules; copies in your phone's own backup (remove those in your phone or Google account settings); and your Google Play subscription (cancel it in Google Play).

**Health information**
Some of what you enter, like triggers and what drinking used to help with, relates to your recovery. We keep it on your phone, send it only to make the feature you tapped work, and never use it for advertising. Next Sober Hour is not a medical provider.

**Children**
(unchanged) Not intended for anyone under 13; we do not knowingly collect information from children.

**Contact**
Questions or requests about privacy: [PRIVACY EMAIL — please provide], or the Support page in the app.

**Changes to this policy**
(unchanged wording) Last updated: [date of publish].

## Google Play notes (wording only; the Data Safety form isn't touched)
- The policy now names every processor (Lovable AI Gateway/Google Gemini, Google Maps Platform, ElevenLabs, Google Play, Stripe, hosting) and the data types. Later, the Data Safety form should match: health info, precise location, app activity, purchase history.
- A real privacy contact email is required. **You need to provide it.**
- The page's canonical address changes to `https://www.nextsoberhourapp.com/privacy-policy`. Point the Play listing's privacy policy link there.

## Technical notes
- One file: `src/routes/privacy-policy.tsx`. Edit the `sections` text, the intro, `LAST_UPDATED`, and the `URL` constant. Add icons from lucide-react, which is already installed. The layout stays the same.
- Website publish only. No Android build is needed, because the app loads the live site.
- Open question before publishing: should "Health information" reference the Washington My Health My Data Act or FTC wording? I recommend a lawyer's review; the draft avoids legal claims.
