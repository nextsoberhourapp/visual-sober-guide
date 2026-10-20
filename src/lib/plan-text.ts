/**
 * Blueprint's spoken plan text. The input type deliberately has NO place fields:
 * Google Maps / Places content must never be sent to text-to-speech, and neither
 * may the saved trusted contact's name.
 */
export type PlanTextInput = {
  windowLabel: string;
  ideas: ReadonlyArray<{ title: string; caption: string }>;
  drink: { name: string; build: string } | null;
  /** Only whether a trusted person is saved. Their name is never spoken. */
  hasPerson: boolean;
};

export function buildPlanText({ windowLabel, ideas, drink, hasPerson }: PlanTextInput): string {
  return [
    `Your plan for ${windowLabel.toLowerCase()}.`,
    ...ideas.map((d) => `${d.title}. ${d.caption}`),
    drink ? `Something to drink: ${drink.name}. ${drink.build}.` : "",
    hasPerson ? "If it gets loud, text your trusted person." : "Pick a safe person to text.",
    "Ride home: Uber or Lyft.",
  ]
    .filter(Boolean)
    .join(" ");
}
