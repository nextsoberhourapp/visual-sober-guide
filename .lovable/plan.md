# Add a Privacy Policy page at /privacy-policy

One new page. Nothing else in the app changes.

## What gets added

A new public page at `/privacy-policy` that anyone can open without logging in, shareable as a direct link.

It uses the existing Next Sober Hour look: same logo, colors, fonts, header, card style, and mobile-first spacing as the rest of the app.

Contents:
- Short plain-language intro ("Sobriety is private...")
- What stays on your phone (name, photo, triggers/mood/faith setup, trusted contacts, saved spots and favorites)
- What leaves the phone, and only when you tap (activity ideas, nearby search location, read-aloud text, call/text/share handled by your own phone)
- What is never collected (no account, no tracking, no ads, nothing sold)
- Payments: the Founding Supporter contribution is handled on Stripe's own page; card details never reach the app
- How to erase everything (You tab → Delete everything on this device)
- Children: not intended for under 13
- Changes to this policy, plus a "last updated" date
- Contact line for privacy questions

A Back button in the header returns the user to where they came from (or Home if opened directly from a shared link).

## What stays untouched

The existing `/privacy` page, all other pages, navigation, buttons, database, login, subscription, payments, timer, profile, and app functions are left exactly as they are. No links are added to any existing page; `/privacy-policy` is reached by direct URL.

## Technical notes

- New file `src/routes/privacy-policy.tsx` using `createFileRoute("/privacy-policy")`.
- Reuses existing `Screen`, `TopBar`, `SectionTitle`, and `MedicalDisclaimer` from `src/components/visual.tsx`; no new components, styles, or dependencies.
- Route-level `head()` with its own title, description, og:title/og:description, og:type, twitter:card.
- No auth guard and no server function, so it prerenders and is publicly reachable.

## Contact detail needed

The policy needs a contact email for privacy questions. If none is given, the page will say questions can be sent through the app's support page instead.

## After the build

Publish the app and report the public URL: `https://visual-sober-guide.lovable.app/privacy-policy`
