# You screen disclaimer wording + Help visual check (Preview only)

## What I found
The You screen disclaimer does contain the old sentence. Current text:
"Stopping suddenly can be dangerous for people with alcohol dependence. If you drink heavily every day, talk to a doctor first. In an emergency call 911 or 988. Next Sober Hour is support, not medical advice, therapy, or a crisis service."

Important: this disclaimer is one shared block (`MedicalDisclaimer` in `src/components/visual.tsx`). The same block also shows on Now, Companion, Plus, Terms, Privacy and the Privacy Policy screens. Changing it on You changes it on all seven screens. Making it different only on You would mean creating a second copy, which I don't recommend because the two would drift apart over time.

## Change
Replace only the sentence "In an emergency call 911 or 988." with:
"For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.)."

New full text:
"Stopping suddenly can be dangerous for people with alcohol dependence. If you drink heavily every day, talk to a doctor first. For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.). Next Sober Hour is support, not medical advice, therapy, or a crisis service."

File: `src/components/visual.tsx` (one sentence). Nothing else changes.

## Tests
- Add one check to `src/__tests__/welcome-help.test.ts`: the disclaimer contains the new sentence, and the old one is gone.
- Run the full test suite and the type check, then report the results.

## Visual check
Check the Help page and the You disclaimer at Samsung phone size (360 wide) in Light and Dark mode. Look at readability, line wrapping and whether anything is cut off. Report back with screenshots.

No publishing.
