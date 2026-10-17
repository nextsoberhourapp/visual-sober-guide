# Item 2 (extended) — Exact server-side choices for Moment, Game Plan, Faith and Quiet (no publish)

Only `src/lib/ai-payload.ts` and `src/__tests__/ai-provider-boundary.test.ts` change.

## How the server tells the requests apart (existing fields only)
- Faith reading: `kind === "faith-reading"`
- Quiet reading: `kind === "secular-reading"`
- Game Plan: `kind === "ideas"` and `cat === "gameday"`
- Moment: `kind === "ideas"` and `cat` is not `"gameday"`. Other idea screens (Pick, Blueprint) never send place, urge, alcoholNear or supportTone, so the Moment lists have no effect on them.
- Missing or unknown kind: the sanitizer already falls back to `"ideas"` for faith-field protection. For these four fields, the server checks the raw incoming `kind`. If it is missing or not one of the three known values, all four fields are dropped.

## Allowlists (exact match, separate per request type)
Moment
- place: "home alone", "with friends who are drinking", "a restaurant or bar", "at work", "a hotel or traveling", "in my car", "somewhere else"
- urge: "mild", "strong", "very strong", "out of control"
- alcoholNear: "yes, it is right here", "no", "someone is offering it to me", "I already started drinking"
- supportTone: "gentle", "straight talk", "spiritual", "keep me distracted"

Game Plan
- place: "at the stadium or arena", "at a sports bar", "at a watch party", "watching at home", "at a restaurant", "tailgating outside"
- alcoholNear: "everyone around me is drinking", "a few people are drinking", "nobody is really drinking", "I already started drinking"
- supportTone: "keep me distracted"
- urge: always dropped
- crew: still sent as `social` and checked by the shared SOCIAL list, which stays unchanged

Faith: supportTone "spiritual" only. place, urge and alcoholNear are always dropped.
Quiet: supportTone "straight" only. place, urge and alcoholNear are always dropped.

No combined tone list. Values are never trimmed, case-folded, renamed or mapped to a near match. Any missing, altered, wrong-screen or unknown value becomes null, and the existing prompt already leaves out null lines. No new content is added.

## Provider-boundary tests (real handler, mocked gateway, final outbound body)
1. Moment: valid values pass through; tampered place/urge/alcoholNear/tone are absent.
2. Game Plan: "keep me distracted" passes; "gentle" (Moment-only) is absent; tampered tone, place and alcoholNear are absent; urge "strong" is absent; valid place and alcoholNear pass through.
3. Faith: "spiritual" passes; "straight", "straight talk" and a tampered tone are absent; injected place/urge/alcoholNear are absent.
4. Quiet: "straight" passes; "spiritual", "straight talk" and a tampered tone are absent; injected place/urge/alcoholNear are absent.
5. Missing and unknown kind: the tone and the other three fields are absent; the existing faith-field protections still pass.

Tests use distinctive sentinel strings so an absence check cannot pass by accident. "Absent" means the value does not appear in the prompt line built for that field.

## Checks and report
Run `bunx vitest run`, `bunx tsgo --noEmit`, and ESLint on the two files. Report items 1–9, then stop. Nothing is published, deployed, built, or changed outside this scope. If another file turns out to be needed, stop and report first.
