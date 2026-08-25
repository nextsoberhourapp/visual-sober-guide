# Final sweep: remove leftover generic recovery-app wording

A copy-only sweep across every route, component and content file. No layout, images, icons, buttons, flows, AI logic or subscription behavior changes. All legal, privacy, terms, medical-disclaimer and crisis wording stays verbatim.

## What the scan found

Clean already: home, moment, hour, pick, win body lines, activities, leave, myself, mocktails, animals, triggers, gameday, blueprint, faith, stories, flex, progress, support, companion, nearby, guide. No "recovery journey", "sobriety streak", "one day at a time", "you got this", "wellness", "milestone" or "accountability" language in user-facing text.

Remaining generic, competitor-style strings — all in page metadata plus one hero line:

- `plus`: title "Sober Hour Plus — Unlimited Support" and description "Unlimited AI companion and voice support, personalized activities and saved blueprints" read like a generic SaaS feature list.
- `profile`: title "Your Setup — Preferences & Profile" uses stock app-settings wording.
- `game-plan`: description is two sentences of explanation rather than one immediate line.
- `confidence`: description is long and therapy-flavored ("small sober challenges for talking, flirting, dancing and being present").
- `win`: description describes the feature ("A quick celebration... plus proof of the hours you've won") instead of speaking to the person who just made it.
- `support`: hero line "You don't have to do this alone." is the single most common line in every competitor recovery app.

Intentionally left alone: the Maps search terms in `nearby.tsx` ("SMART Recovery meeting", "recovery support group") are internal Google Places queries, not user-facing text, and changing them would break meeting results. AI prompt files already ban relapse/willpower/statistics language and stay as-is.

## Changes

Rewrite only these strings, keeping titles under 60 characters and descriptions under 160:

- `plus` title: "Sober Hour Plus — Protect More Than One Hour"; description: voice support any hour, picks made for you, plans you can keep.
- `profile` title: "Your Setup — Tune the App to Your Night".
- `game-plan` description: one line — four taps, three sober plays for the game.
- `confidence` description: one line — borrowed confidence into the real thing, one small move at a time.
- `win` description: speak to the person — you protected the hour, here's the proof.
- `support` hero line: replace with an immediate, specific line such as "Your person is one tap away."

Nothing else changes: no section titles, button labels, activity copy, timer messages, AI prompts, disclaimers or footer links.

## Technical notes

Edits touch `head()` meta arrays in `src/routes/plus.tsx`, `profile.tsx`, `game-plan.tsx`, `confidence.tsx`, `win.tsx`, and one JSX string in `src/routes/support.tsx`. Each route keeps its own unique title, description, og:title, og:description, og:type and twitter:card.
