export const MAPS_LOCATION_NOTICE =
  "Your exact location and the search go through our server to Google Maps.";

/** Shown before any location request for a Google Maps search. */
export function MapsLocationNotice() {
  return (
    <p className="text-xs text-muted-foreground" data-maps-location-notice>
      {MAPS_LOCATION_NOTICE}
    </p>
  );
}
