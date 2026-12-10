import type { PlusFeatureId } from "./plus-features";

export type PlusPreview = { title: string; line: string };

export const PLUS_PREVIEWS: Record<Exclude<PlusFeatureId, "savedPlans">, PlusPreview> = {
  gameday: {
    title: "Game day, sober",
    line: "Plan your game before you walk in: what to order (soda and lime, frozen lemonade, a halftime coffee run), where to sit, who to text, and when to leave. Then time your hour, get your ride home, and celebrate when you make it.",
  },
  faith: {
    title: "Faith & quiet",
    line: "One calm minute. Short prayers, scripture and reflection matched to how you feel, or a spiritual-not-religious path. Then start a timer for your practice.",
  },
  drinks: {
    title: "Alcohol-free drink ideas",
    line: "Something cold and interesting in your hand. Browse drinks, build your own, and tap Show the server to get the exact words to order. Save favorites. Drink-like options a trigger? Switch to simple ones like tea, lemonade, juice or coffee.",
  },
  animals: {
    title: "Animal lovers",
    line: "Let an animal carry this hour. Pick your pet, home or out, and a vibe, and get one idea at a time: brush your pet, teach a trick, hit a dog park, visit a cat café or a shelter. Find real animal places near you.",
  },
  activities: {
    title: "Do this instead",
    line: "Choose how long you have (5 to 60 minutes) and what sounds good: Move, Watch, Eat or drink, Outside, Create, Animals, Quiet or Social. You'll get one idea to start right away.",
  },
  pickHome: {
    title: "Find me something to do",
    line: "One real idea for your next hour, matched to your time and setup, with a first step and a timer. Not it? Tap Something different or Surprise me.",
  },
};
