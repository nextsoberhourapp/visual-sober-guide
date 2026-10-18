import type { PhotoMeta, PlaceAttribution } from "@/lib/nearby.functions";

/**
 * Google Maps attribution for Places content shown without an embedded map.
 * Place it inside the same container as the Places content it credits.
 */
export function GoogleAttribution() {
  return (
    <p className="text-[11px] text-muted-foreground" data-google-attribution>
      Places from{" "}
      <span translate="no" className="font-medium">
        Google Maps
      </span>
    </p>
  );
}

/** Third-party data providers Google returned for one place. */
export function PlaceAttributions({ items }: { items: PlaceAttribution[] }) {
  if (!items.length) return null;
  return (
    <p className="mt-1 text-[11px] text-muted-foreground">
      {items.map((a, i) => (
        <span key={`${a.provider}-${i}`}>
          {i > 0 ? ", " : "Data: "}
          {a.providerUri ? (
            <a href={a.providerUri} target="_blank" rel="noreferrer" className="underline">
              {a.provider}
            </a>
          ) : (
            a.provider
          )}
        </span>
      ))}
    </p>
  );
}

/** Photo author credit plus a link to the source photo on Google Maps. */
export function PhotoAttribution({ meta }: { meta: PhotoMeta | null }) {
  if (!meta) return null;
  const authors = meta.authorAttributions;
  if (!authors.length && !meta.googleMapsUri) return null;
  return (
    <p className="flex flex-wrap items-center gap-1 px-4 pt-2 text-[11px] text-muted-foreground">
      {authors.map((a, i) => (
        <span key={`${a.displayName}-${i}`} className="inline-flex items-center gap-1">
          {a.photoUri ? (
            <img src={a.photoUri} alt="" className="size-4 rounded-full" loading="lazy" />
          ) : null}
          {a.uri ? (
            <a href={a.uri} target="_blank" rel="noreferrer" className="underline">
              {a.displayName}
            </a>
          ) : (
            a.displayName
          )}
        </span>
      ))}
      {meta.googleMapsUri ? (
        <a href={meta.googleMapsUri} target="_blank" rel="noreferrer" className="underline">
          View on Google Maps
        </a>
      ) : null}
    </p>
  );
}
