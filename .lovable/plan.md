# Help page emergency wording update (Preview only)

New sentence (used in both places, exactly as written):
"For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.)."

## 1. Introduction on the Help page — `src/routes/help.tsx` line 29
Current: "Need a person, a ride or crisis help? Use Support. In an emergency call 911 or 988."
New: "Need a person, a ride or crisis help? Use Support. For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.)."

## 2. FAQ "Is Next Sober Hour a crisis service?" — `src/lib/help-copy.ts` line 87
Current: No. From the app: "Next Sober Hour is support, not medical advice, therapy, or a crisis service. In an emergency call 911 or 988."
New: No. Next Sober Hour is support, not medical advice, therapy, or a crisis service. For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.).

Note for your review: the old answer quoted the You screen disclaimer word for word. That disclaimer is not being changed, so I will remove the "From the app:" quote marks to keep the answer accurate. Tell me if you would rather update the You disclaimer too (not included here).

## Tests
- Add one check in `src/__tests__/welcome-help.test.ts`: the FAQ answer contains the exact new sentence and no longer contains "In an emergency call 911 or 988."
- Run the full test suite and typecheck; report results. No publish.

Nothing else changes.
