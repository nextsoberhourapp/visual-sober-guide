// Plus feature ids. Labels feed the Plus page "What you get" list, in this order.
export const PLUS_FEATURES = [
  { id: "savedPlans", label: "Save and reuse your plans" },
  { id: "pickHome", label: "Find me something to do" },
  { id: "activities", label: "Activities / Do" },
  { id: "gameday", label: "Game day" },
  { id: "drinks", label: "Drink ideas" },
  { id: "dating", label: "Dating & confidence" },
  { id: "animals", label: "Animal lovers" },
] as const;
export type PlusFeatureId = (typeof PLUS_FEATURES)[number]["id"];

// Route files that must never use the Plus lock. blueprint, gameday, mocktails,
// confidence, animals, activities and find-something are left off on purpose.
export const ALWAYS_FREE_ROUTES = [
  "index", "moment", "hour", "win", "leave", "myself", "triggers", "companion", "pick",
  "faith", "nearby", "support", "progress", "stories", "flex", "profile", "privacy",
  "privacy-policy", "terms", "guide", "plus", "beta", "founding-supporter",
] as const;
