import type { PlusFeatureId } from "./plus-features";

export type PlusPreview = { title: string; line: string };

export const PLUS_PREVIEWS: Record<Exclude<PlusFeatureId, "savedPlans">, PlusPreview> = {
  gameday: {
    title: "Game day, sober",
    line: "Plan your game before you walk in: what to order (soda and lime, frozen lemonade, a halftime coffee run), where to sit, who to text, and when to leave. Then time your hour, get your ride home, and celebrate when you make it.",
  },
  dating: {
    title: "Dating & confidence",
    line: "Turn borrowed confidence into the real thing. Pick what drinking used to help you do and get a small, doable challenge. Try built-in ideas, sober date ideas and real places near you. With AI ideas on, get quick help with what to say, joining in, flirting or calming your nerves.",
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
