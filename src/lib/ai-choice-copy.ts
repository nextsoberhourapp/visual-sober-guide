/** AI choice wording, shared by AiChoiceSheet and the lazily loaded AiChoiceDrawer. */

/** First layer: short copy shown when the sheet opens. */
export const AI_CHOICE_SHORT = [
  "Some features use AI to personalize suggestions. If you choose AI, information needed for that feature is sent to outside AI services, which may retain it under their own policies. Depending on the feature, this can include your time, interests, feelings or triggers, urge level, faith preferences, or confidence goals, plus anything you type in Guide. You can save trusted contacts in YOU at the bottom-right of the page. When using Guide, avoid typing names, phone numbers, email addresses, or other details that could identify you or someone else.",
  "We don't intentionally add your saved name, photo, contacts, stories, wins, or GPS location.",
  "Listen and Find Nearby work separately.",
] as const;

/** Fields that may be sent, matched to src/lib/ai-payload.ts. Positive claims only. */
export const AI_SENT_FIELDS = [
  "Time you have",
  "Energy",
  "Body and movement",
  "Budget",
  "Alone or with people",
  "Mobility",
  "Interests",
  "Trigger or feeling tags you pick from the app's list",
  "Whether faith matters to you",
  "Moment: the place category you pick (like home alone, in my car, at work)",
  "Moment: how strong the urge is",
  "Animals: your pet choice",
  "Animals: home or out",
  "Dating & Confidence: the confidence goal you pick",
  "Faith & Quiet: your selected faith tradition",
  "Faith & Quiet: reading style",
  "Faith & Quiet: what you need",
  "Faith & Quiet: how you feel right now",
  "Guide: what you type",
] as const;

export const AI_GUIDE_WARNING =
  "We try to remove phone numbers, email addresses and saved contact names from Guide text, but we can't guarantee every identifying detail will be caught. Avoid typing details that identify you.";

/** Second layer: SEE WHAT'S SENT. */
export const AI_CHOICE_DETAIL = {
  where:
    "AI requests go through the Lovable AI Gateway to Google Gemini. These outside services may retain requests under their own policies.",
  sentIntro: "Depending on the feature, these may be sent:",
  sent: AI_SENT_FIELDS,
  momentNote: "In Moment, the place category you choose is not GPS location.",
  notAdded:
    "We don't intentionally add your saved name, photo, contacts, stories, wins or GPS location to AI requests.",
  guide: AI_GUIDE_WARNING,
  separate:
    "Listen (read aloud) works separately from this choice. Find Nearby (Google Maps) works separately from this choice.",
} as const;

export const AI_OFF_TEXT = "AI ideas are off.";
export const AI_OFF_LINK = "Turn on in You";
export const AI_UNAVAILABLE_TEXT = "Ideas aren't available right now.";
