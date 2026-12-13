/** Approved Welcome + Help wording (Stage 4 / Stage 5, with approved edits). */

/** Saved only when the person taps "Don't show this again". */
export const WELCOME_HIDDEN_KEY = "nsh.welcome-hidden";
/** Old key, saved for everyone who merely saw Welcome; removed on open. */
export const LEGACY_WELCOME_SEEN_KEY = "nsh.welcome-seen";

export const welcomeCopy = {
  dontShow: "Don't show this again",
  call988: "Call 988",
  label: "NEW",
  title: "Welcome to Next Sober Hour",
  lead: "Don't lose your power for one tempting hour.",
  tagline: "STOP DOOM SCROLLING. GET BACK TO LIVING.",
  tabs: [
    { name: "Now", text: "Support during tempting moments." },
    { name: "Do (Plus)", text: "Discover enjoyable real-world activities, even without a craving." },
    { name: "Support", text: "Connect with trusted people, rides, and safety resources." },
    { name: "You", text: "Fill out your profile for a more personalized experience: your name, trusted contacts, preferences, voice and privacy." },
  ],
  plusApp:
    "Sober Hour Plus: tap Sober Hour Plus: see what's included on Now to subscribe or Restore purchases. To manage or cancel, go to You → Manage or cancel subscription. Crisis help is always free.",
  plusWeb:
    "Sober Hour Plus is available in the Android app. Already subscribed? Go to You → Subscribed on Google Play or Subscribed on Apple to manage or cancel. Crisis help is always free.",
  helpHint: "Questions later? Tap ? at the top of the main screens.",
  needSomeone: "Need someone right now?",
  goSupport: "Go to Support",
  showMe: "SHOW ME HOW",
  start: "START EXPLORING",
  skip: "Skip",
} as const;

export const helpSections: { title: string; steps: string[] }[] = [
  {
    title: "Now · for tempting moments",
    steps: [
      "Now is the first screen you see.",
      "For fast help, use Uber, Lyft, Safe person or 988 at the top.",
      'Under the "I need help right now" heading, tap 15, 30, or 60 min.',
      "Follow the next screens to get through that time.",
      "Scroll down for IN THE MOMENT ideas.",
    ],
  },
  {
    title: "Do · find something to do, any time",
    steps: [
      "Do is part of Sober Hour Plus.",
      'Tap Do at the bottom. You\'ll see "What sounds good right now?"',
      "Under HOW LONG?, pick the time you have.",
      "Under WHAT SOUNDS GOOD?, tap Move, Watch, Eat or drink, Outside, Create, Animals, Quiet or Social.",
      "Can't decide? Tap Surprise me.",
      "Then follow the idea you get.",
    ],
  },
  {
    title: "Support · people, rides and safety",
    steps: [
      "Tap Support at the bottom.",
      "Use Call, Text, Ride or Share.",
      "Under YOUR PEOPLE, tap Add number so they're ready when you need them.",
      "Tap Check in with my person, or pick a GET HOME SAFE option.",
      "Or use Get me a ride, Add a trusted contact or Crisis help line.",
    ],
  },
  {
    title: "You · preferences, voice and privacy",
    steps: [
      "Under YOUR ADVENTURE SETUP, pick your energy, movement, time, alone or with people, budget, faith ideas and a cause you care about.",
      "Under TRUSTED CONTACTS, add phone numbers or tap Add contact.",
      "Under VOICE, pick Calm, Warm or Steady, and turn Autoplay on or off.",
      "Under YOUR PRIVACY: How we handle your info, Delete everything on this device, Privacy and Terms.",
    ],
  },
];

export const helpFaqs: { q: string; a: string }[] = [
  {
    q: "Now or Do: which should I use?",
    a: "Use Now when a craving or tempting moment hits. Use Do any time you want something enjoyable to do, no craving needed. Do is part of Sober Hour Plus. Crisis help is always free.",
  },
  {
    q: "How do I add a number for my people?",
    a: "Support › YOUR PEOPLE › Add number, or You › TRUSTED CONTACTS › Add phone number. For someone new, tap Add a trusted contact or Add contact.",
  },
  {
    q: "How do I turn the voice off?",
    a: "You › VOICE: tap Autoplay to turn it off. The text always stays.",
  },
  {
    q: "Why are the time choices different?",
    a: "Now offers 15, 30 or 60 min. Do and You also offer shorter times.",
  },
  { q: "How do I delete my data?", a: "You › Delete everything on this device." },
  {
    q: "Is Next Sober Hour a crisis service?",
    a: "No. Next Sober Hour is support, not medical advice, therapy, or a crisis service. For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.).",
  },
];

export const helpContact = {
  email: "hello@nextsoberhourapp.com",
  note: "For technical app questions only. Please do not include personal recovery information.",
};

/** Main tabs that show the ? button and can show the Welcome. */
export const MAIN_TAB_PATHS = ["/", "/activities", "/support", "/profile"] as const;
