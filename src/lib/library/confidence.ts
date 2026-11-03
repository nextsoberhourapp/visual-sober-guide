/** Built-in Dating & Confidence deck (18+, non-explicit). Images resolve in the route. */
export type DcImage = "dating" | "coffee" | "myself" | "support" | "stretch" | "art" | "bowling" | "leave";

export type DcIdea = {
  id: string;
  section: "before" | "plans" | "moment";
  title: string;
  firstStep: string;
  minutes: number;
  where: "home" | "out";
  needsDestination?: true;
  image: DcImage;
};

export const DC_IDEAS: DcIdea[] = [
  { id: "dc-plan-exit", section: "before", title: "Plan your exit first", firstStep: "Pick your end time and how you'll get home", minutes: 5, where: "home", image: "dating" },
  { id: "dc-order-ready", section: "before", title: "Decide your order ahead", firstStep: "Pick a non-alcoholic drink before you sit down", minutes: 5, where: "home", image: "coffee" },
  { id: "dc-one-line", section: "before", title: "Practice one line out loud", firstStep: '"I don\'t drink. What are you having?"', minutes: 5, where: "home", image: "myself" },
  { id: "dc-text-ally", section: "before", title: "Text someone you trust", firstStep: "Say where you're going and when", minutes: 5, where: "home", image: "support" },
  { id: "dc-shake-off", section: "before", title: "Shake off the nerves", firstStep: "One song, move, breathe out", minutes: 5, where: "home", image: "stretch" },
  { id: "dc-coffee-walk", section: "plans", title: "Coffee and a walk", firstStep: "Pick a café first, then suggest a short daytime walk", minutes: 60, where: "out", needsDestination: true, image: "coffee" },
  { id: "dc-museum-date", section: "plans", title: "Gallery or museum visit", firstStep: "Plenty to talk about", minutes: 60, where: "out", needsDestination: true, image: "art" },
  { id: "dc-cook-date", section: "plans", title: "Cook a meal together", firstStep: "Once you know each other well, pick a new recipe", minutes: 60, where: "home", image: "dating" },
  { id: "dc-active-date", section: "plans", title: "Play a game together", firstStep: "Bowling, mini golf or a board game", minutes: 60, where: "out", needsDestination: true, image: "bowling" },
  { id: "dc-dessert-date", section: "plans", title: "Dessert out", firstStep: "Short and sweet", minutes: 30, where: "out", needsDestination: true, image: "coffee" },
  { id: "dc-step-out", section: "moment", title: "Step out for two minutes", firstStep: "Fresh air, three slow breaths", minutes: 5, where: "out", image: "leave" },
  { id: "dc-say-it", section: "moment", title: "Say it plainly", firstStep: '"I don\'t drink." No reason needed', minutes: 5, where: "out", image: "dating" },
  { id: "dc-switch-plan", section: "moment", title: "Suggest moving somewhere else", firstStep: '"Want to grab dessert instead?"', minutes: 5, where: "out", image: "dating" },
  { id: "dc-honest-out", section: "moment", title: "Head out early", firstStep: '"I\'ve had a nice time, I\'m heading out"', minutes: 5, where: "out", image: "leave" },
  { id: "dc-debrief", section: "moment", title: "Check in with someone after", firstStep: "Text one person how it went", minutes: 5, where: "home", image: "support" },
];

/** Deck shown for a time window: never longer than chosen, skipped ideas left out. */
export function dcDeck(minutes: number, rejected: string[]): DcIdea[] {
  return DC_IDEAS.filter((d) => d.minutes <= minutes && !rejected.includes(d.id));
}

/** Select each eligible idea before repeating, without saving a rejection. */
export function dcIdeaForStep(ideas: readonly DcIdea[], step: number): DcIdea | null {
  if (!ideas.length) return null;
  const safeStep = Number.isFinite(step) ? Math.max(0, Math.trunc(step)) : 0;
  return ideas[safeStep % ideas.length] ?? null;
}
