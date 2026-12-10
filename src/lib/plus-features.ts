// Plus feature ids. Later batches add more.
export const PLUS_FEATURES = [
  { id: "savedPlans", label: "Save and reuse your plans" },
  { id: "gameday", label: "Game day, sober" },
  { id: "faith", label: "Faith & quiet" },
  { id: "drinks", label: "Alcohol-free drink ideas" },
  { id: "animals", label: "Animal lovers" },
  { id: "activities", label: "Do this instead" },
  { id: "pickHome", label: "Find me something to do" },
] as const;
export type PlusFeatureId = (typeof PLUS_FEATURES)[number]["id"];

// Route files that must never use the Plus lock. blueprint, gameday, faith,
// mocktails, confidence and animals are left off on purpose (free + Plus parts later).
export const ALWAYS_FREE_ROUTES = [
  "index", "moment", "hour", "win", "leave", "myself", "triggers", "companion", "pick",
  "activities", "nearby", "support", "progress", "stories", "flex", "profile", "privacy",
  "privacy-policy", "terms", "guide", "plus", "beta", "founding-supporter",
] as const;
