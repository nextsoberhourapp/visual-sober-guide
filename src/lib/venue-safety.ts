/**
 * Pure venue classifier for Near me results. "allow" never means alcohol-free.
 * Type identifiers checked against Google Place Types (New) Table A/B, Dec 2026
 * ("distillery" is not a Google type and is left out).
 */
export type VenueVerdict = "exclude" | "notice" | "allow";
export type VenueMode = "meetings" | "recreation";
export type VenueInput = {
  displayName?: { text?: string } | null;
  primaryType?: string | null;
  types?: string[] | null;
  containingPlaces?: unknown[] | null;
};

export const ALCOHOL_NOTICE_TEXT = "Alcohol may be served here.";

/** The app's fixed meeting searches; only an exact match turns on meetings mode. */
export const MEETING_QUERIES = [
  "AA meeting",
  "NA meeting",
  "SMART Recovery meeting",
  "recovery support group",
  "church recovery meeting",
  "community center support group",
] as const;

export const HARD_ALCOHOL = [
  "night_club", "brewery", "brewpub", "winery", "casino", "liquor_store", "beer_garden",
  "cocktail_bar", "wine_bar", "pub", "irish_pub", "sports_bar", "hookah_bar", "lounge_bar",
  "bar_and_grill", "gastropub", "japanese_izakaya_restaurant",
];
export const GENERIC = ["establishment", "point_of_interest", "food", "store", "premise"];
export const ENTERTAINMENT = ["comedy_club", "live_music_venue", "karaoke", "event_venue", "concert_hall", "dance_hall"];
export const ACTIVITY_FIRST = ["bowling_alley", "amusement_center", "video_arcade", "amusement_park", "movie_theater"];
export const MEETING_HOSTS = ["church", "place_of_worship", "community_center", "library", "hospital"];

const ALCOHOL_NAME =
  /\b(bar|tavern|pub|brewery|brewing|winery|distillery|liquor|spirits|saloon|lounge|cocktail|casino|tipsy|taproom|tap room|tap house|ale house|alehouse|beer|wine|booze|speakeasy|cantina|nightclub|gastropub|izakaya|watering hole)\b/i;
const MEETING_NAME = /\b(alcoholics anonymous|narcotics anonymous|smart recovery|celebrate recovery|al-anon|recovery meeting)\b/i;
const MEETING_ABBR = /\b(AA|NA)\b/;

export function venueModeFor(query: string): VenueMode {
  return (MEETING_QUERIES as readonly string[]).includes(query) ? "meetings" : "recreation";
}

export function classifyVenue(place: VenueInput, mode: VenueMode): VenueVerdict {
  const name = place.displayName?.text ?? "";
  const primary = place.primaryType ?? "";
  const types = place.types ?? [];
  const all = primary ? [primary, ...types] : types;

  if (all.some((t) => HARD_ALCOHOL.includes(t))) return "exclude";
  if (primary === "bar") return "exclude";
  if (ALCOHOL_NAME.test(name)) return "exclude";

  if (!primary || GENERIC.includes(primary)) {
    const evidence =
      MEETING_NAME.test(name) || MEETING_ABBR.test(name) || all.some((t) => MEETING_HOSTS.includes(t));
    if (!(mode === "meetings" && evidence)) return "exclude";
  }

  if (
    mode === "recreation" &&
    ENTERTAINMENT.includes(primary) &&
    ((place.containingPlaces?.length ?? 0) > 0 || / at | @ /i.test(name))
  ) {
    return "exclude";
  }

  if (types.includes("bar")) {
    return primary.endsWith("restaurant") || ACTIVITY_FIRST.includes(primary) ? "notice" : "exclude";
  }
  return "allow";
}
