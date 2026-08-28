/**
 * Short, fresh encouraging messages for the active timer screen.
 * `messageFor(activity?)` picks one message, biasing toward messages that
 * match the activity the user selected.
 */

const timerMessages = [
  { text: "You chose different. This hour is yours.", tags: ["general", "choice"] },
  { text: "One small move. That's the whole job right now.", tags: ["move", "active"] },
  { text: "Stay with this moment.", tags: ["calm", "breathe", "quiet"] },
  { text: "You're already moving in a new direction.", tags: ["move", "active", "outside"] },
  { text: "This one passes. Stay in the hour.", tags: ["craving", "calm", "breathe"] },
  { text: "You're choosing a life you can be present for.", tags: ["choice", "drink", "social"] },
  { text: "You're here for this one. All of it.", tags: ["general", "drink", "quiet", "outside"] },
  { text: "This is part of your adventure.", tags: ["adventure", "outside", "creative", "social"] },
  { text: "Every sober choice opens up something new.", tags: ["choice", "creative", "social", "adventure"] },
  { text: "Something is quietly being rebuilt right now.", tags: ["general", "choice"] },
  { text: "Small move. Real change.", tags: ["general", "move", "active"] },
  { text: "Forget forever. Just this hour.", tags: ["general", "calm"] },

];

function tagsForActivity(activity?: string): string[] {
  if (!activity) return [];
  const t = activity.toLowerCase();
  const out: string[] = [];

  if (
    t.includes("walk") ||
    t.includes("step") ||
    t.includes("hike") ||
    t.includes("trail") ||
    t.includes("move") ||
    t.includes("run") ||
    t.includes("bike") ||
    t.includes("cycle") ||
    t.includes("gym") ||
    t.includes("dance") ||
    t.includes("stretch") ||
    t.includes("active") ||
    t.includes("climb") ||
    t.includes("skate") ||
    t.includes("bowl") ||
    t.includes("batting") ||
    t.includes("kayak") ||
    t.includes("paddle") ||
    t.includes("ride") ||
    t.includes("swim") ||
    t.includes("flex")
  ) {
    out.push("move", "active");
  }

  if (
    t.includes("breathe") ||
    t.includes("craving") ||
    t.includes("urge") ||
    t.includes("wave") ||
    t.includes("calm") ||
    t.includes("quiet") ||
    t.includes("still") ||
    t.includes("sit") ||
    t.includes("pray") ||
    t.includes("meditate") ||
    t.includes("journal") ||
    t.includes("spiritual") ||
    t.includes("faith") ||
    t.includes("scripture") ||
    t.includes("verse") ||
    t.includes("reflect") ||
    t.includes("breath") ||
    t.includes("steady") ||
    t.includes("leave")
  ) {
    out.push("calm", "breathe", "craving");
  }


  if (
    t.includes("friend") ||
    t.includes("call") ||
    t.includes("people") ||
    t.includes("social") ||
    t.includes("together") ||
    t.includes("group") ||
    t.includes("party") ||
    t.includes("game") ||
    t.includes("trivia") ||
    t.includes("comedy") ||
    t.includes("music") ||
    t.includes("concert") ||
    t.includes("karaoke") ||
    t.includes("bar") ||
    t.includes("stadium") ||
    t.includes("tailgate") ||
    t.includes("team")
  ) {
    out.push("social", "choice");
  }

  if (
    t.includes("create") ||
    t.includes("art") ||
    t.includes("paint") ||
    t.includes("draw") ||
    t.includes("sketch") ||
    t.includes("write") ||
    t.includes("cook") ||
    t.includes("build") ||
    t.includes("make") ||
    t.includes("craft") ||
    t.includes("photo") ||
    t.includes("film") ||
    t.includes("pottery") ||
    t.includes("thrifting")
  ) {
    out.push("creative", "adventure");
  }

  if (
    t.includes("drink") ||
    t.includes("tonic") ||
    t.includes("mocktail") ||
    t.includes("soda") ||
    t.includes("tea") ||
    t.includes("coffee") ||
    t.includes("shirley") ||
    t.includes("palmer") ||
    t.includes("fizzy") ||
    t.includes("beverage") ||
    t.includes("ginger")
  ) {
    out.push("drink", "choice");
  }

  if (
    t.includes("outside") ||
    t.includes("outdoor") ||
    t.includes("park") ||
    t.includes("trail") ||
    t.includes("nature") ||
    t.includes("sun") ||
    t.includes("air") ||
    t.includes("sunrise") ||
    t.includes("stars")
  ) {
    out.push("outside", "adventure");
  }

  if (
    t.includes("animal") ||
    t.includes("pet") ||
    t.includes("dog") ||
    t.includes("cat") ||
    t.includes("shelter")
  ) {
    out.push("outside", "adventure", "social");
  }

  return out;
}

export function messageFor(activity?: string): string {
  const tags = tagsForActivity(activity);
  const candidates = tags.length
    ? timerMessages.filter((m) => m.tags.some((tag) => tags.includes(tag)))
    : timerMessages;

  const pool = candidates.length ? candidates : timerMessages;
  return pool[Math.floor(Math.random() * pool.length)]!.text;
}
