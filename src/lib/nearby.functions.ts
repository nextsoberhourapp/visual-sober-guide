import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  lat: z.number(),
  lng: z.number(),
  query: z.string().min(2).max(120),
  radiusMeters: z.number().min(500).max(50000).default(16000),
});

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
  mapsUri: string | null;
  website: string | null;
};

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

export const findNearby = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data }) => {
    const lovableKey = process.env["LOVABLE_API_KEY"];
    const mapsKey = process.env["GOOGLE_MAPS_API_KEY_1"] ?? process.env["GOOGLE_MAPS_API_KEY"];
    if (!lovableKey || !mapsKey) {
      return { status: "needs_connection" as const, places: [] as NearbyPlace[] };
    }

    const gateway = "https://connector-gateway.lovable.dev/google_maps";
    const headers = {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": mapsKey,
      "Content-Type": "application/json",
      "X-Goog-FieldMask": [
        "places.id",
        "places.displayName",
        "places.formattedAddress",
        "places.location",
        "places.nationalPhoneNumber",
        "places.currentOpeningHours.openNow",
        "places.currentOpeningHours.weekdayDescriptions",
        "places.priceLevel",
        "places.rating",
        "places.primaryTypeDisplayName",
        "places.types",
        "places.googleMapsUri",
        "places.websiteUri",
        "places.photos",
      ].join(","),
    };

    const res = await fetch(`${gateway}/places/v1/places:searchText`, {
      method: "POST",
      headers,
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
    const raw = (json.places ?? []).filter((p) => {
      const types: string[] = p.types ?? [];
      if (types.some((t) => BLOCKED.includes(t))) return false;
      return !nameBlocked.test(p.displayName?.text ?? "");
    });

    const places: NearbyPlace[] = await Promise.all(
      raw.slice(0, 9).map(async (p) => {
        let photo: string | null = null;
        const photoName: string | undefined = p.photos?.[0]?.name;
        if (photoName) {
          try {
            const pr = await fetch(
              `${gateway}/${photoName}/media?maxWidthPx=800&skipHttpRedirect=true`,
              {
                headers: {
                  Authorization: `Bearer ${lovableKey}`,
                  "X-Connection-Api-Key": mapsKey,
                },
              },
            );
            if (pr.ok) photo = ((await pr.json()) as { photoUri?: string }).photoUri ?? null;
          } catch {
            photo = null;
          }
        }
        const hoursList: string[] = p.currentOpeningHours?.weekdayDescriptions ?? [];
        const today = hoursList[(new Date().getDay() + 6) % 7] ?? null;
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
          hours: p.currentOpeningHours?.openNow === true ? (today ?? "Open now") : today,
          cost: p.priceLevel ? (COST[p.priceLevel] ?? null) : null,
          rating: typeof p.rating === "number" ? p.rating : null,
          photo,
          mapsUri: p.googleMapsUri ?? null,
          website: p.websiteUri ?? null,
        };
      }),
    );

    return { status: "ok" as const, places };
  });
