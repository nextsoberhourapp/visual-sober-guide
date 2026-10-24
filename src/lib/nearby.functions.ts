import { createServerFn } from "@tanstack/react-start";
import { checkRateLimit } from "./rate-limit.server";
import { z } from "zod";

export const NearbyInput = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  query: z.string().min(2).max(120),
  radiusMeters: z.number().min(500).max(50000).default(16000),
  /** Applied after blocked-place filtering; Google order is kept. */
  resultLimit: z.number().int().min(1).max(9).default(9),
  /** false = no photo fields requested and zero photo media calls. */
  includePhotos: z.boolean().default(true),
  /** Optional hard straight-line limit, applied before resultLimit and photos. */
  maxDistanceMiles: z.number().min(0.5).max(50).optional(),
});

/** Third-party data provider Google requires us to credit. */
export type PlaceAttribution = { provider: string; providerUri: string | null };
export type PhotoAuthor = { displayName: string; uri: string | null; photoUri: string | null };
/** Photo credit + source link. The photo resource name is never included. */
export type PhotoMeta = { authorAttributions: PhotoAuthor[]; googleMapsUri: string | null };

export type NearbyPlace = {
  id: string;
  name: string;
  description: string;
  address: string;
  distanceMiles: number | null;
  phone: string | null;
  hours: string | null;
  cost: string | null;
  rating: number | null;
  photo: string | null;
  photoMeta: PhotoMeta | null;
  attributions: PlaceAttribution[];
  mapsUri: string | null;
  website: string | null;
};

const SEARCH_BASE_FIELDS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.nationalPhoneNumber",
  "places.currentOpeningHours.openNow",
  "places.priceLevel",
  "places.rating",
  "places.primaryTypeDisplayName",
  "places.types",
  "places.googleMapsUri",
  "places.websiteUri",
  "places.attributions",
];
const SEARCH_PHOTO_FIELDS = [
  "places.photos.name",
  "places.photos.authorAttributions",
  "places.photos.googleMapsUri",
];
export const SEARCH_FIELD_MASK = [...SEARCH_BASE_FIELDS, ...SEARCH_PHOTO_FIELDS].join(",");
export const SEARCH_FIELD_MASK_NO_PHOTOS = SEARCH_BASE_FIELDS.join(",");

export const DETAILS_FIELD_MASK = [
  "id",
  "displayName",
  "formattedAddress",
  "nationalPhoneNumber",
  "googleMapsUri",
  "websiteUri",
  "primaryTypeDisplayName",
  "attributions",
  "photos.name",
  "photos.authorAttributions",
  "photos.googleMapsUri",
].join(",");

const GATEWAY = "https://connector-gateway.lovable.dev/google_maps";

const BLOCKED = [
  "bar",
  "liquor_store",
  "wine_bar",
  "pub",
  "night_club",
  "brewery",
  "winery",
  "casino",
];

const COST: Record<string, string> = {
  PRICE_LEVEL_FREE: "Free",
  PRICE_LEVEL_INEXPENSIVE: "$",
  PRICE_LEVEL_MODERATE: "$$",
  PRICE_LEVEL_EXPENSIVE: "$$$",
  PRICE_LEVEL_VERY_EXPENSIVE: "$$$$",
};

function miles(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 3958.8;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) *
      Math.cos((bLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(s)) * 10) / 10;
}

const str = (v: unknown) => (typeof v === "string" && v ? v : null);

/** Only Google's own openNow flag; never picks a weekday line by server clock. */
export function openHoursLabel(h: { openNow?: unknown } | null | undefined): string | null {
  return h?.openNow === true ? "Open now" : null;
}

export function readAttributions(raw: unknown): PlaceAttribution[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((a) => {
    const provider = str((a as { provider?: unknown })?.provider);
    return provider
      ? [{ provider, providerUri: str((a as { providerUri?: unknown }).providerUri) }]
      : [];
  });
}

export function readAuthors(raw: unknown): PhotoAuthor[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((a) => {
    const o = (a ?? {}) as { displayName?: unknown; uri?: unknown; photoUri?: unknown };
    const displayName = str(o.displayName);
    return displayName ? [{ displayName, uri: str(o.uri), photoUri: str(o.photoUri) }] : [];
  });
}

function keys() {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const mapsKey = process.env["GOOGLE_MAPS_API_KEY_1"] ?? process.env["GOOGLE_MAPS_API_KEY"];
  return lovableKey && mapsKey ? { lovableKey, mapsKey } : null;
}

/**
 * Resolves the first photo to a viewable link. The photo resource name is read
 * here, used only for the media request, and never returned, logged or stored.
 */
async function resolvePhoto(
  rawPhotos: unknown,
  k: { lovableKey: string; mapsKey: string },
): Promise<{ photo: string | null; photoMeta: PhotoMeta | null }> {
  const first = Array.isArray(rawPhotos) ? (rawPhotos[0] as Record<string, unknown>) : null;
  const resourceName = first ? str(first["name"]) : null;
  if (!first || !resourceName) return { photo: null, photoMeta: null };
  try {
    const pr = await fetch(`${GATEWAY}/${resourceName}/media?maxWidthPx=800&skipHttpRedirect=true`, {
      headers: { Authorization: `Bearer ${k.lovableKey}`, "X-Connection-Api-Key": k.mapsKey },
    });
    if (!pr.ok) return { photo: null, photoMeta: null };
    const photo = str(((await pr.json()) as { photoUri?: unknown }).photoUri);
    if (!photo) return { photo: null, photoMeta: null };
    return {
      photo,
      photoMeta: {
        authorAttributions: readAuthors(first["authorAttributions"]),
        googleMapsUri: str(first["googleMapsUri"]),
      },
    };
  } catch {
    return { photo: null, photoMeta: null };
  }
}

export const findNearby = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => NearbyInput.parse(input))
  .handler(async ({ data }) => {
    const k = keys();
    if (!k) return { status: "needs_connection" as const, places: [] as NearbyPlace[] };
    if (!(await checkRateLimit("ms")).ok) {
      return { status: "error" as const, places: [] as NearbyPlace[] };
    }
    const resultLimit = data.resultLimit ?? 9;
    const includePhotos = data.includePhotos ?? true;

    const res = await fetch(`${GATEWAY}/places/v1/places:searchText`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${k.lovableKey}`,
        "X-Connection-Api-Key": k.mapsKey,
        "Content-Type": "application/json",
        "X-Goog-FieldMask": includePhotos ? SEARCH_FIELD_MASK : SEARCH_FIELD_MASK_NO_PHOTOS,
      },
      // Built only from validated fields; input is never spread into the body.
      body: JSON.stringify({
        textQuery: data.query,
        openNow: true,
        maxResultCount: 12,
        locationBias: {
          circle: {
            center: { latitude: data.lat, longitude: data.lng },
            radius: data.radiusMeters,
          },
        },
      }),
    });

    if (!res.ok) {
      // Never log the request or response body: it can contain the user's location.
      console.error(`findNearby failed [${res.status}]`);
      if (res.status === 403) {
        return { status: "key_restricted" as const, places: [] as NearbyPlace[] };
      }
      return { status: "error" as const, places: [] as NearbyPlace[] };
    }

    const json = (await res.json()) as { places?: any[] };
    const nameBlocked = /\b(bar|tavern|pub|brewery|brewing|winery|distillery|liquor|spirits|saloon|lounge|cocktail|casino)\b/i;
    const maxMiles = data.maxDistanceMiles;
    const raw = (json.places ?? []).filter((p) => {
      const types: string[] = p.types ?? [];
      if (types.some((t) => BLOCKED.includes(t))) return false;
      if (nameBlocked.test(p.displayName?.text ?? "")) return false;
      if (maxMiles == null) return true;
      // Hard locality limit: drop far or unlocated places before the limit and photos.
      const lat = p.location?.latitude;
      const lng = p.location?.longitude;
      if (typeof lat !== "number" || typeof lng !== "number") return false;
      return miles(data.lat, data.lng, lat, lng) <= maxMiles;
    });

    const places: NearbyPlace[] = await Promise.all(
      raw.slice(0, resultLimit).map(async (p) => {
        const { photo, photoMeta } = includePhotos
          ? await resolvePhoto(p.photos, k)
          : { photo: null, photoMeta: null };
        return {
          id: String(p.id),
          name: p.displayName?.text ?? "Place",
          description: p.primaryTypeDisplayName?.text ?? "",
          address: p.formattedAddress ?? "",
          distanceMiles:
            p.location?.latitude != null
              ? miles(data.lat, data.lng, p.location.latitude, p.location.longitude)
              : null,
          phone: p.nationalPhoneNumber ?? null,
          hours: openHoursLabel(p.currentOpeningHours),
          cost: p.priceLevel ? (COST[p.priceLevel] ?? null) : null,
          rating: typeof p.rating === "number" ? p.rating : null,
          photo,
          photoMeta,
          attributions: readAttributions(p.attributions),
          mapsUri: p.googleMapsUri ?? null,
          website: p.websiteUri ?? null,
        };
      }),
    );

    return { status: "ok" as const, places };
  });

/** Normal Place ID strings only: no format pattern; Google decides validity. */
const DetailsInput = z.object({ id: z.string().min(1).max(512) });

export type PlaceDetails = {
  id: string;
  name: string;
  description: string;
  address: string;
  phone: string | null;
  photo: string | null;
  photoMeta: PhotoMeta | null;
  attributions: PlaceAttribution[];
  mapsUri: string | null;
  website: string | null;
};

export const getPlaceDetails = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => DetailsInput.parse(input))
  .handler(async ({ data }) => {
    const k = keys();
    if (!k) return { status: "needs_connection" as const, place: null };
    if (!(await checkRateLimit("md")).ok) return { status: "unavailable" as const, place: null };
    try {
      const res = await fetch(`${GATEWAY}/places/v1/places/${encodeURIComponent(data.id)}`, {
        headers: {
          Authorization: `Bearer ${k.lovableKey}`,
          "X-Connection-Api-Key": k.mapsKey,
          "X-Goog-FieldMask": DETAILS_FIELD_MASK,
        },
      });
      if (!res.ok) {
        console.error(`getPlaceDetails failed [${res.status}]`);
        return { status: "unavailable" as const, place: null };
      }
      const p = (await res.json()) as {
        photos?: unknown;
        attributions?: unknown;
        displayName?: { text?: string };
        primaryTypeDisplayName?: { text?: string };
        formattedAddress?: string;
        nationalPhoneNumber?: string;
        googleMapsUri?: string;
        websiteUri?: string;
      };
      const { photo, photoMeta } = await resolvePhoto(p.photos, k);
      const place: PlaceDetails = {
        id: data.id,
        name: p.displayName?.text ?? "Place",
        description: p.primaryTypeDisplayName?.text ?? "",
        address: p.formattedAddress ?? "",
        phone: p.nationalPhoneNumber ?? null,
        photo,
        photoMeta,
        attributions: readAttributions(p.attributions),
        mapsUri: p.googleMapsUri ?? null,
        website: p.websiteUri ?? null,
      };
      return { status: "ok" as const, place };
    } catch {
      return { status: "unavailable" as const, place: null };
    }
  });
