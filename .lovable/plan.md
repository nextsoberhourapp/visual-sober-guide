# Welcome + Help: final design check (read-only)

Nothing has been changed, built or published. No live probes, AI or audio requests were made.

## 1. Attachments inspected
- **Stage 4 PDF** (`NSH_Stage4_Welcome_Help_Final.pdf`): I read all of it — the four tabs, the Welcome, Help, tab instructions, existing vs new, open questions, the video storyboard and the appendix.
- **Stage 5 HTML** (`NSH_Welcome_Help_Prototype.html`): I read its wording, its native `<dialog>` setup, the Escape/close handling and the storage logic.
- Prototype-only parts I won't copy: the toolbar, "Reset Welcome", the fake screens, "Sample profile", the prototype storage key, and the "Prototype: shown as text only…" line.

## 2. Welcome copy I intend to use (Stage 5, word for word, except one flagged line)

```text
[label]   NEW · FIRST VISIT          <- mismatch, see item 3 (C1)
[button]  Skip ✕
Welcome to Next Sober Hour
Don't lose your power for one tempting hour.
STOP DOOM SCROLLING. GET BACK TO LIVING.
Now      Support during tempting moments.
Do       Discover enjoyable real-world activities, even without a craving.
Support  Connect with trusted people, rides, and safety resources.
You      Personalize preferences, contacts, voice, and privacy settings.
Questions later? Tap ? at the top of any screen.     <- see C4
Need someone right now?  [Go to Support]
[SHOW ME HOW]  [START EXPLORING]
```

**C1 fix (smallest change):** I'd replace "NEW · FIRST VISIT" with **"NEW"**. One word fits the existing badge, and it's true for both new and existing users. Nothing else in the copy changes.

## 3. Stage 4 vs Stage 5 differences needing your decision

- **C2, background:** Stage 4 keeps the header, quick-help row and tabs live, so 988 can be tapped through the card. Stage 5 blocks the background. Following your rule, Stage 5 wins: the background is blocked, and Go to Support is the urgent path. The 988 chip stays visible but dimmed until the card closes.
- **C3, tab descriptions:** the two versions word the four tab lines differently (Stage 4: "A tempting moment? Pick 15, 30 or 60 min…"). Stage 5 wins.
- **C4, "at the top of any screen":** Help (?) will only be on the four main tabs, not every screen. The smallest fix is **"at the top of the main screens."** I'll keep the original line if you prefer it.
- **C5, Help page heading:** Stage 5 shows a "NEW" label beside "Help". I'll leave it out of production unless you want it.
- **C6, "SOCIAL" in capitals:** Stage 4 writes "Social"; Stage 5 and the app use "SOCIAL" in some places. Help will follow the app.
- **C7, the video card:** Stage 4 says to hide it until the video exists. Stage 5 shows a "Tutorial video · coming later" placeholder card. Your brief keeps the placeholder, so it'll be static text with no video loading.

## 4. Help instructions and FAQs checked against the code

### Verified, will ship

**Now**
- Uber, Lyft, Safe person and 988 at the top.
- 15, 30 and 60 min under "I want to drink right now."
- IN THE MOMENT.

**Do**
- "What sounds good right now?"
- HOW LONG? with 5, 15, 30 and 60.
- The eight categories.
- Surprise me.

**Support**
- Call, Text, Ride and Share.
- YOUR PEOPLE › Add number.
- Share where I am.
- GET HOME SAFE.
- Get me a ride, Add a trusted contact, and Crisis help line.

**You**
- YOUR ADVENTURE SETUP.
- TRUSTED CONTACTS with Add contact and "Add phone number".
- VOICE with Calm, Warm and Steady, plus an "Autoplay on/off" button.
- Plan and Go Plus.
- How we handle your info, Delete everything on this device, Privacy and Terms.

**FAQs**
- Now or Do: which should I use?
- How do I add a number for my people?
- How do I turn the voice off? The app already says "Turn autoplay on or off. The text always stays." This one has a "Needs confirmation" label in Stage 5; the code confirms it, so I'll ship it without the label.
- Why are the time choices different? Code confirms Now has 15/30/60, Do has 5/15/30/60, and You has 5/10/15/20/30/60. Shipping without the label.
- How do I delete my data?
- Is Next Sober Hour a crisis service? The quote matches the You disclaimer word for word.
- Email: `mailto:hello@nextsoberhourapp.com` with your exact reminder line.

### Omit, or reword for your review

- **"Set Remind me later and Voice support."** Both are display-only rows in the app (fixed "8:00 PM" and "On"), so there's nothing to set. I'd remove this instruction and keep only "Check your Plan or tap Go Plus."
- **"Under SHOW ME MORE OF, choose topics you like."** In the app these are links to pages (Game day, Faith, Drink ideas, Plan ahead, Dating & confidence), not topics you pick. Suggested rewording: "Under SHOW ME MORE OF, tap Game day, Faith, Drink ideas, Plan ahead or Dating & confidence." It needs your approval.
- **"Follow the next screens to get through that time"** (Now) and **"Then follow the idea you get"** (Do): both are flagged in Stage 5. The flows exist, but the wording is general. I'll leave them out unless you approve them.
- **FAQ "What does Go Plus include?"** It's still marked "Needs confirmation", and prices exist in the app but change. I'll leave it out until you approve the answer.
- **FAQ "Where is my information kept?"** It's marked "Answer under review". The app also says "Everything you type stays on this phone", which isn't fully accurate with AI, voice and Maps. I'll leave it out.

## 5. Final minimal file list

**Edited by hand (6 files)**
- `src/components/visual.tsx`: add an optional `help` prop to `TopBar`. Without it, nothing changes.
- `src/routes/index.tsx`: add a "?" in the Now header and mount the Welcome gate.
- `src/routes/activities.tsx`, `src/routes/support.tsx`, `src/routes/profile.tsx`: turn on `help` in the header.
- `src/__tests__/wipe.test.ts`: check that `nsh.welcome.seen` is removed.

**New (6 files)**
- `src/lib/welcome.ts`: reads and writes the flag, plus a small in-memory reopen signal.
- `src/components/WelcomeGate.tsx`: the startup check.
- `src/components/WelcomeDialog.tsx`: the Welcome card.
- `src/routes/help.tsx`: the Help page.
- `src/__tests__/welcome.test.tsx` and `src/__tests__/help.test.tsx`: tests.

**Generated automatically:** `src/routeTree.gen.ts` gains `/help`.

**Not touched:** `__root.tsx`, `wipe.ts` (it already removes everything starting with `nsh.`), AI, voice, billing, timers, photos and Support actions. No packages, services, tables or network calls.

## 6. Android Back and Welcome replay

- **What the code shows:** there's no back-button handling in the web code, and no `popstate` listener. Native Back is the default WebView behavior: go back in history, or exit the app if there's no history.
- **Dialog:** the existing Radix `ui/dialog`, which blocks the background like Stage 5. Focus starts on Skip and returns to the Now heading on close.
- **Accessibility:** works with TalkBack, has 48px targets, the card scrolls at maximum font size, and the open/close animation turns off with reduced motion.
- **When it's marked seen:** only on Skip, START EXPLORING, SHOW ME HOW, Go to Support, or Escape. Simply appearing doesn't count, as you asked.
- **No history entries or search parameters.** SHOW ME HOW and Go to Support close the card, then use normal router navigation (one normal page change).
- **Replay:** Help's "Show the Welcome Again" sets an in-memory signal, then navigates to `/`. The gate on Now sees the signal and opens the card. Nothing is added to the address bar or saved.
- **When it shows:** the gate runs only on Now, after the page loads, and only if no other dialog is open. Timers, deep links and inner screens never show it.
- **Remaining uncertainty (Samsung test needed):**
  - Pressing Back while the card is open on a fresh launch may exit the app instead of closing it. The card isn't marked seen in that case, so it shows again next time. That's accepted, not a defect.
  - Browser Back and Android Back may also behave differently from each other.

## 7. Recommendation

**READY FOR LIMITED IMPLEMENTATION**, provided you approve these copy decisions:
- C1: "NEW · FIRST VISIT" becomes "NEW"
- C4: "any screen" becomes "the main screens"
- the omissions and rewording in item 4

None of these block the technical design. Implementing won't publish anything; publishing stays a separate approval.
