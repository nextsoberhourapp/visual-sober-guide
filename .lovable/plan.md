# Privacy, Terms, and a clear recovery/medical disclaimer

Verified today: the app already has a plain-language `/privacy` page linked from the You tab, and a medical disclaimer block at the bottom of the home screen. There is no Terms of Use page, and the disclaimer only appears in one place.

## What gets added

### 1. Terms of Use (`/terms`)
A new one-screen page in the same visual style as `/privacy` (surface cards, icon per block, short lines):

- What this app is: ideas and support for the next hour, made by the app owner.
- What it is not: not medical care, therapy, treatment, or a crisis service.
- Your responsibility: you choose the activity; go at your own pace and stay safe.
- Subscription: free trial, then paid; cancel anytime through the app store; beta testers get full access at no charge.
- AI content: suggestions and chat are generated and can be wrong — use judgement.
- Your content: stories, notes and contacts stay on your device; you can erase them anytime.
- Contact line for questions (placeholder until you give an email).

### 2. One shared disclaimer block
A small reusable component with the recovery/medical wording, used in the same words everywhere:

> Stopping suddenly can be dangerous for people with alcohol dependence. If you drink heavily every day, talk to a doctor first. In an emergency call 911 or 988. Next Sober Hour is support, not medical advice, therapy, or a crisis service.

It appears on: home (replacing the current copy), the AI companion screen, the You tab, `/privacy`, and `/terms`.

### 3. Links people can actually find
A small footer row on the You tab: **Privacy · Terms · Disclaimer**, plus a Terms line under the subscription button on the Plus screen.

## Technical notes

- New `src/routes/terms.tsx` with its own head metadata (title, description, og tags, canonical).
- New `MedicalDisclaimer` component in `src/components/visual.tsx`; home, companion, profile, privacy and terms render it instead of inline copy.
- Only presentation and copy changes: no backend, no subscription logic, no design system, color, font, logo, or navigation changes.
- All statements describe what the app actually does; no compliance or certification claims.

## Needs your input

The Terms page needs a contact email (or "reply in the app store" instead) and confirmation that billing runs through the app store rather than card payments in-app. I can ship with neutral placeholders and you can correct them after.
