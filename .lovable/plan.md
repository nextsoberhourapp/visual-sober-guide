# Read-only assessment: least privilege and product positioning

No changes made, nothing built or published. If you approve this, nothing gets built: it is a report only. Any fixes would be a separate plan.

## 1. Built-in ideas (no AI, nothing leaves the phone)
- Ranking happens on the phone, in `rankedFor()` / `score()`, using saved settings only: interests, energy, social (alone/people), mobility, budget, minutes, faith on/off, liked IDs and skipped IDs.
- Ideas that are always hidden: skipped ideas, retired IDs, and active-only ideas when movement is "Seated".
- Triggers, name, photo and contacts are not used for built-in ranking.

## 2. AI (only after the person says yes)
- Activity ideas send only fixed choices: kind, energy, body, minutes, budget, social, trigger tags (fixed list only, typed triggers dropped), interests and an optional category.
- Faith tradition and reading style are sent only on Faith readings, and only when the tradition is one from the fixed list.
- Never sent: name, photo, contacts, phone numbers, free-text cause, liked or skipped lists, location, stories, wins or saved spots. Tests check this, and the server rebuilds every request from allowed fields only.
- Guide chat sends at most the last 3 messages. Emails, phone numbers and saved contact names are removed first, but this removal is best effort.
- The AI can only suggest. It has no tools, no actions, and cannot write to the phone or the server. It only returns text and idea cards.

## 3. Maps / Places (only when the person taps)
- Location is requested only when the person taps a button (Nearby "find" button, or the place-first buttons on Blueprint, Animals and Confidence). There are no automatic retries.
- Sent: one latitude/longitude, a short search word (2 to 120 characters) and a fixed field list. Place details are fetched by place ID only.
- Coordinates are never stored, and errors log only status codes.

## 4. Nothing sent silently
- Location: no. It is always a tap, then the phone's own permission prompt.
- Recovery and faith data: only as fixed tags, and only inside AI calls the person agreed to. Built-in ideas send nothing.

## 5. Consent gate
- Every AI call goes through `withAiConsent()`. It waits for "yes", otherwise it returns "off" without calling the AI.
- Late or stale replies are dropped after consent is withdrawn or the phone is wiped.
- The answer is saved only on the phone (`nsh.ai-consent`). Delete Everything clears it first.
- Gap: the check happens only on the phone. The server does not verify consent, so someone sending requests directly could skip it. They would still get only the allowed fields.

## 6. Positioning copy
- Clear disclaimers in the Disclaimer sheet, the crisis section, Terms ("Not medical care, therapy, treatment, or a crisis service"; "does not diagnose") and the AI rules ("never a therapist, doctor").
- No built-in text found that claims a cure, diagnosis, treatment, prevention or clinical proof.
- Borderline: the secular "science" quotes (`src/lib/secular-quotes.ts`) are labeled "Idea from ... research" and make body-effect claims. Examples: "Cold water on the face slows the heart rate", "Cravings ... fade ... usually inside about twenty minutes", "reliably lifts your own mood". These are not treatment claims, but they sound like proven health facts.

## 7. Gaps to address before publish
1. Server-side consent: the server does not enforce the AI consent check (see 5). Decide whether that is acceptable or add a lightweight check.
2. Guide removal of personal details is best effort. Free text the person types can still reach the AI.
3. Wording of the research-style quotes: soften them to "may help" or "some people find", and consider a safety note on the cold-water idea for heart conditions. This needs the clinical/content review.
4. Backup cards shown when the AI fails still say "craving", "urge" and "shots" (known from the earlier audit).
5. Still open: clinical/content review, manual Android check, deep security scan, and the live security-header check.

---

# Read-only addendum: possible youth-serving pilot

## Adult-only today
- The only place the app says it is adult-only is the Terms page: "Made by the app owner, for adults 18+."
- Onboarding, the home screen, the You page and Dating & Confidence do not say this anywhere on screen.
- Dating & Confidence is written for adults. The AI instructions say "sober adults ... flirty and romantic situations" and use an "adult" tone. The screen offers "Flirt" and "Feel confident in bed", plus sober date ideas.
- There are no personal accounts. People use the app without signing up, and everything is stored on the phone. The only sign-in is the owner's admin page.

## Age gate or parent consent
- None. There is no age question, no birth date, no age gate and no parent or guardian consent step.

## Staff or organization check-in
- None. There is no staff role, no organization, no check-in and no escalation to staff. Searches for staff, organization, check-in and escalation words found nothing.

## Crisis help and handoff to a person
- Help is only through tap-to-call or text actions: the person's own trusted contacts, 911, 988 and the "Crisis help line" button (tel:988), plus links to rides and AA/NA meetings.
- There is no automatic alert, no live person built into the app, and no monitoring. The AI Guide is not a crisis responder.

## Current pilots
- Pilots are individual app access only. Beta testers get a code from the owner's admin page, and the code is checked on the phone (`nsh.beta`).
- There is no staff dashboard, no reporting, and nobody can see testers' activity.

## Assumptions that make a youth pilot inappropriate without a separate design and review
- The Terms say adults 18+ only, and the app has no way to check age.
- Dating & Confidence includes intimacy and flirting content written for adults.
- Content is built around adult drinking situations: bars, nightlife, rideshares, date scenarios and mocktails as drink stand-ins.
- The medical disclaimer is written for adult alcohol dependence.
- The app relies on staying private on the phone with no oversight. A youth program would likely need age-appropriate consent, oversight, and legal and privacy review (for example COPPA and school or organization rules). None of that exists today.
- AI can be used with only the person's own yes. There is no adult or organization approval layer.
