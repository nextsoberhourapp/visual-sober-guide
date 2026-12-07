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
  "bar_and_grill", "gastropub", "japanese_izakaya_restaurant", "vineyard",
];
export const GENERIC = ["establishment", "point_of_interest", "food", "store", "premise"];
export const ENTERTAINMENT = ["comedy_club", "live_music_venue", "karaoke", "event_venue", "concert_hall", "dance_hall"];
export const ACTIVITY_FIRST = ["bowling_alley", "amusement_center", "video_arcade", "amusement_park", "movie_theater"];
export const MEETING_HOSTS = ["church", "place_of_worship", "community_center", "library", "hospital"];

/** Documented recreation primaries aligned with the app's fixed destination searches.
 * Restaurant cuisine primaries are additionally accepted by the exact _restaurant suffix.
 * Generic services, medical venues and unknown categories are not recreation evidence.
 */
export const RECREATION_ALLOWED = [
  ...ENTERTAINMENT, ...ACTIVITY_FIRST,
  "restaurant", "cafe", "coffee_shop", "coffee_roastery", "coffee_stand", "bakery",
  "tea_house", "tea_store", "ice_cream_shop", "dessert_shop", "acai_shop", "bagel_shop",
  "bistro", "cafeteria", "cake_shop", "candy_store", "chocolate_shop", "confectionery",
  "deli", "diner", "donut_shop", "food_court", "juice_shop", "noodle_shop", "pastry_shop",
  "salad_shop", "sandwich_shop", "steak_house", "cat_cafe", "dog_cafe",
  "art_gallery", "art_museum", "art_studio", "auditorium", "castle", "cultural_landmark",
  "cultural_center", "fountain", "historical_place", "history_museum", "monument", "museum",
  "performing_arts_theater", "sculpture", "library", "book_store", "educational_institution",
  "school", "sports_school", "community_center", "amphitheatre", "opera_house", "philharmonic_hall",
  "park", "city_park", "state_park", "national_park", "botanical_garden", "garden",
  "hiking_area", "nature_preserve", "natural_feature", "scenic_spot", "observation_deck",
  "beach", "lake", "river", "mountain_peak", "woods", "picnic_ground", "plaza", "town_square",
  "tourist_attraction", "visitor_center", "historical_landmark", "marina",
  "adventure_sports_center", "athletic_field", "arena", "sports_activity_location", "sports_club",
  "sports_coaching", "sports_complex", "stadium", "fitness_center", "gym", "yoga_studio",
  "ice_skating_rink", "skateboard_park", "cycling_park", "swimming_pool", "tennis_court",
  "golf_course", "indoor_golf_course", "miniature_golf_course", "ski_resort", "go_karting_venue",
  "paintball_center", "indoor_playground", "playground", "water_park", "barbecue_area",
  "aquarium", "zoo", "wildlife_park", "wildlife_refuge", "farm", "ranch", "stable", "dog_park",
  "pet_store", "pet_care", "pet_boarding_service", "market", "farmers_market", "flea_market",
] as const;

const isRestaurant = (primary: string) => primary === "restaurant" || primary.endsWith("_restaurant");

const ALCOHOL_NAME =
  /\b(bar|tavern|pub|brewery|brewing|winery|distillery|liquor|spirits|saloon|lounge|cocktail|casino|tipsy|taproom|tap room|tap house|ale house|alehouse|beer|wine|booze|speakeasy|cantina|nightclub|gastropub|izakaya|watering hole)\b/i;
const MEETING_NAME = /\b(alcoholics anonymous|narcotics anonymous|smart recovery|celebrate recovery|al-anon|recovery meeting)\b/i;
const MEETING_ABBR = /\b(AA|NA)\b/;

/** Pure whole-word check; names such as Beerman, Barnes and Barbara are not alcohol evidence. */
export function hasAlcoholName(name: string): boolean {
  return ALCOHOL_NAME.test(name);
}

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
  if (hasAlcoholName(name)) return "exclude";
  // Empty string means missing; whitespace, uppercase and punctuation are malformed.
  if (primary && !/^[a-z][a-z0-9_]*$/.test(primary)) return "exclude";

  const hosted = (place.containingPlaces?.length ?? 0) > 0 || / at | @ /i.test(name);
  const activity = ACTIVITY_FIRST.includes(primary);
  const entertainment = ENTERTAINMENT.includes(primary);
  if (mode === "meetings") {
    if (activity || entertainment) return "exclude";
    const hostEvidence = all.some((t) => MEETING_HOSTS.includes(t));
    if (hosted && !hostEvidence) return "exclude";
    if (!hostEvidence && !MEETING_NAME.test(name) && !MEETING_ABBR.test(name)) return "exclude";
  } else {
    if (!isRestaurant(primary) && !(RECREATION_ALLOWED as readonly string[]).includes(primary)) return "exclude";
    if (hosted && (activity || entertainment)) return "exclude";
  }

  if (types.includes("bar")) {
    return isRestaurant(primary) || activity ? "notice" : "exclude";
  }
  return "allow";
}
