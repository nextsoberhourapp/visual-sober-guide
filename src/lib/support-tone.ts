/**
 * The Moment support styles should sound different even when AI is unavailable.
 * Do not store style-specific text or modify a user's saved voice preference.
 * Spiritual uses its own guided flow, so the introduction below is for /moment
 * only. Straight Talk deliberately keeps its existing presentation unchanged.
 */
export type MomentSupportTone =
  | "gentle"
  | "straight talk"
  | "spiritual"
  | "keep me distracted";

/** A short human-readable lead shown and read aloud before an activity. */
export function supportToneIntro(tone: string | null): string | null {
  switch (tone) {
    case "gentle":
      return "No pressure. Would you like to try one small thing? Please go at your own pace.";
    case "keep me distracted":
      return "Let's change the channel. Pick something that grabs your attention and jump in.";
    default:
      return null;
  }
}

/** The exact instruction Straight Talk sent before this branch. Do not reword. */
export const STRAIGHT_TALK_RULE = "Tone they asked for: straight talk. Match it.";

/** The exact instruction Quiet sends in the live app. Do not reword. */
export const QUIET_RULE = "Tone they asked for: straight. Match it.";

/**
 * Explicit generation rules instead of a generic "match tone" instruction.
 * The server's existing safety, timing, and activity constraints still apply.
 */
export function supportToneRule(tone: string | null): string {
  switch (tone) {
    case "gentle":
      return [
        "SUPPORT STYLE — GENTLE: Sound warm, patient, compassionate, polite, reassuring, and invitational, never clinical.",
        "In the why line and first step, use natural polite phrases such as 'please', 'Would you like to…',",
        "'would you mind…', 'If you're comfortable…', and 'take your time'.",
        "Offer one small, achievable first move as an invitation. Never pressure, scold, or cheerlead.",
        "Titles and steps may stay short and plain.",
        "Keep the activity genuinely interesting; gentle does not mean boring or infantilizing.",
      ].join(" ");
    case "straight talk":
      // Approved behavior: byte-for-byte the instruction Straight Talk has always sent.
      return STRAIGHT_TALK_RULE;
    case "straight":
      // Quiet (secular-reading) only: its original live instruction, byte-for-byte.
      return QUIET_RULE;
    case "keep me distracted":
      return [
        "SUPPORT STYLE — KEEP ME DISTRACTED: Be playful, curious, and action-forward.",
        "Do not dwell on feelings, sobriety, self-improvement, coping strategies, or reassurance.",
        "Give an absorbing, enjoyable activity they can start immediately, with a surprising concrete hook.",
        "The why line should spark curiosity; the first step should get their hands, attention, or body engaged quickly.",
        "Respect the user's location, body, budget, and the existing safety constraints.",
      ].join(" ");
    case "spiritual":
      return [
        "SUPPORT STYLE — SPIRITUAL: Use quiet, grounded, reflective language matched to the chosen faith tradition.",
        "No generic motivational speeches, forced prayer, conversion, or unsupported religious quotes.",
        "Offer a respectful choice, tie each suggested action to the user's selected intention,",
        "and only use sacred passages from the approved candidate list when one is available.",
      ].join(" ");
    default:
      return "";
  }
}
