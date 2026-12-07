/** Built-in Game Plan plays added in the library pass. Images resolve in the route. */
export type PlayGroup = "game" | "home" | "tailgate";
export type PlayImage = "gameday" | "mocktails" | "hostMocktails" | "support" | "outside" | "bowling" | "activities" | "mintLime" | "calm" | "cooler" | "stadiumFoodRun";

export type LibraryPlay = {
  id: string;
  title: string;
  firstStep: string;
  minutes: number;
  group: PlayGroup;
  image: PlayImage;
};

export const GP_LIBRARY_PLAYS: LibraryPlay[] = [
  { id: "gp-water-hand", title: "Keep water or soda in hand", firstStep: "Refill when it's half gone", minutes: 5, group: "game", image: "mintLime" },
  { id: "gp-seat-anchor", title: "Stay put for a whole quarter", firstStep: "Eyes on the game till the whistle", minutes: 15, group: "game", image: "gameday" },
  { id: "gp-food-run", title: "Do the food run", firstStep: "You get the snacks, everyone wins", minutes: 15, group: "game", image: "stadiumFoodRun" },
  { id: "gp-scorekeeper", title: "Keep score on paper", firstStep: "Track one stat for fifteen minutes", minutes: 15, group: "game", image: "gameday" },
  { id: "gp-cheer-loud", title: "Be the loudest fan", firstStep: "Voice up, hands busy", minutes: 15, group: "game", image: "bowling" },
  { id: "gp-early-exit", title: "Leave before the last rush", firstStep: "Beat traffic and the late crowd", minutes: 5, group: "game", image: "outside" },
  { id: "gp-host-snacks", title: "Host with a snack spread", firstStep: "Make one thing you're proud of", minutes: 30, group: "home", image: "activities" },
  { id: "gp-mocktail-round", title: "Make team-color mocktails", firstStep: "Juice plus sparkling water", minutes: 15, group: "home", image: "hostMocktails" },
  { id: "gp-commercial-move", title: "Move at every break", firstStep: "Ten squats, a lap of the room, or seated arm raises", minutes: 5, group: "home", image: "activities" },
  { id: "gp-bracket", title: "Pick the winners on paper", firstStep: "Most right picks the snacks next time", minutes: 15, group: "home", image: "support" },
  { id: "gp-call-fan", title: "Call a fellow fan at halftime", firstStep: "Talk the first half", minutes: 15, group: "home", image: "support" },
  { id: "gp-grill-master", title: "Run the grill", firstStep: "Tongs in hand, cook everything through", minutes: 30, group: "tailgate", image: "outside" },
  { id: "gp-lawn-game", title: "Start a lawn game", firstStep: "Cornhole, catch, anything", minutes: 30, group: "tailgate", image: "outside" },
  { id: "gp-own-cooler", title: "Bring your own drinks and snacks", firstStep: "Pack what you like", minutes: 5, group: "tailgate", image: "cooler" },
  { id: "gp-arrive-late", title: "Arrive closer to kickoff", firstStep: "Less waiting around", minutes: 5, group: "tailgate", image: "outside" },
];

/** Which play group fits a Game Plan place answer. */
export function playGroupFor(place: string | null): PlayGroup | null {
  if (!place) return null;
  if (place === "watching at home" || place === "at a watch party") return "home";
  if (place === "tailgating outside") return "tailgate";
  return "game";
}
