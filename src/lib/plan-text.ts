/**
 * Blueprint's spoken plan text. The input type deliberately has NO place fields:
 * Google Maps / Places content must never be sent to text-to-speech.
 */
export type PlanTextInput = {
  windowLabel: string;
  ideas: ReadonlyArray<{ title: string; caption: string }>;
  drink: { name: string; build: string } | null;
  person: { name: string } | null;
};

export function buildPlanText({ windowLabel, ideas, drink, person }: PlanTextInput): string {
  return [
    `Your plan for ${windowLabel.toLowerCase()}.`,
    ...ideas.map((d) => `${d.title}. ${d.caption}`),
    drink ? `Something to drink: ${drink.name}. ${drink.build}.` : "",
    person ? `If it gets loud, text ${person.name}.` : "Pick a safe person to text.",
    "Ride home: Uber or Lyft.",
  ]
    .filter(Boolean)
    .join(" ");
}
