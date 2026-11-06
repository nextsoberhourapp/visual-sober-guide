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

/**
 * Explicit generation rules instead of a generic "match tone" instruction.
 * The server's existing safety, timing, and activity constraints still apply.
 */
export function supportToneRule(tone: string | null): string {
  switch (tone) {
    case "gentle":
      return [
        "SUPPORT STYLE — GENTLE: Be soft, respectful, and invitational without sounding clinical.",
        "Use naturally polite language such as 'Would you like to…', 'If you're comfortable…', and 'please'.",
        "Suggest just one small, achievable first move at a time. Never use commands, pressure, or cheerleading.",
        "Keep the activity genuinely interesting; gentle does not mean boring or infantilizing.",
      ].join(" ");
    case "straight talk":
    case "straight":
      return [
        "SUPPORT STYLE — STRAIGHT TALK: Keep the existing direct, practical, action-first style.",
        "Use brief, confident everyday wording. No pep talks, filler, scolding, or patronizing language.",
        "Say what to do next clearly, without making promises or sounding harsh.",
      ].join(" ");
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
