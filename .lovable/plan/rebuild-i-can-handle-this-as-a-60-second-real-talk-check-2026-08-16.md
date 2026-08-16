# Rebuild "I can handle this" as a 60-second real-talk check

Only `/myself` changes. Everything else in the app stays exactly as it is.

Today `/myself` is a static page of tools (box breathing, walk, cold drink) with a 15-minute button. It becomes a short, confident, four-step tap flow — no labels, no lecture, no AA push.

## The flow

```text
1. I CAN HANDLE THIS
   "Maybe you can. Let's find out."
   No labels. No lecture. Just be real for 60 seconds.
   [ LET'S GO ]

2. WHAT'S REALLY GOING ON?          (pick one)
   Pissed off · Stressed · Lonely · Want a drink ·
   Bored · Celebrating · I don't know

3. IF YOU DRINK RIGHT NOW,
   WHAT COULD IT MESS WITH?         (pick as many as you want)
   Relationships · Money · Work · Court/legal ·
   My peace · My health · Tomorrow · Nothing
   [ CONTINUE ]

4. Being in control doesn't mean doing everything alone.
   Real control is being able to pause before you make the decision.
   [ PROTECT MY NEXT HOUR ]

5. Five quiet choices:
   Give me something to do   -> existing timer/activity system
   Text / call someone       -> existing support screen
   Find a meeting            -> existing support screen
   Help me get out of here   -> existing "I need to leave" screen
   I'm good for now          -> back home
```

Selections carry into the existing system so the activity screen already knows the mood and the stakes — the same way the moment check-in does.

## Tone and look

- Large tap tiles with an icon each, two per row, one word or two of text.
- Thin progress bar and a back arrow that steps back through answers.
- Confident, slightly challenging voice: "Maybe you can. Let's find out." Never clinical or preachy.
- If step 2 picks "Want a drink" and step 3 picks "Nothing", the copy stays neutral — no callout, no judgment.
- No mention of alcoholism, treatment, AA, or diagnosis anywhere.

## Technical notes

- Rewrite `src/routes/myself.tsx` as a local-state step flow, mirroring the pattern already in `src/routes/moment.tsx` (steps, progress bar, back handling, tile grid).
- Reuse existing components only: `Screen`, `AppLogo`, `ActionButton`, `LinkButton`, lucide icons. No new libraries, images, colors, or fonts.
- "Give me something to do" links to `/pick` with the chosen mood mapped to the existing category key, plus a 15-minute default; "Protect my next hour" preserves that time value.
- Trigger + stakes are saved into the existing profile via `saveProfile` so the AI activity generator reflects them, same fields the moment flow already writes.
- Support links point at the existing `/support` and `/leave` routes — nothing new is created.
- Page `head()` title/description updated to match the new screen.
