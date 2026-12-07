import { ALCOHOL_NOTICE_TEXT } from "@/lib/venue-safety";
import { createFileRoute, useNavigate, useRouter, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { applyLocationResult } from "@/lib/location-state";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Shuffle,
  Info,
  Check,
  Heart,

} from "lucide-react";
import {
  ActionButton,
  LoadingMessage,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { findNearby, getPlaceDetails } from "@/lib/nearby.functions";
import { getPosition } from "@/lib/native";
import { isMeetingsState, meetingsState } from "@/lib/nav-state";
import {
  isSavedSpot,
  loadSavedSpots,
  placeRef,
  toggleSavedSpot,
  type SavedSpot,
} from "@/lib/spots";
import { mapsQueryOptions } from "@/lib/maps-query";
import { limitConcurrency } from "@/lib/limit";
import { MapsLocationNotice } from "@/components/MapsLocationNotice";
import {
  GoogleAttribution,
  PhotoAttribution,
  PlaceAttributions,
} from "@/components/GoogleAttribution";
import {
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  saveProfile,
  timeOptions,
  type Profile,

} from "@/lib/profile";
import {
  MIN_SCENIC_DRIVE_MINUTES,
  SCENIC_QUERIES,
  SCENIC_TIME_OPTIONS,
  SCENIC_TIMER_LABEL,
  scenicMaxMiles,
} from "@/lib/scenic";

export function validateNearbySearch(
  search: Record<string, unknown>,
): { k?: "meetings" | "scenic" } {
  const k = search["k"];
  return k === "meetings" || k === "scenic" ? { k } : {};
}

export const Route = createFileRoute("/nearby")({
  validateSearch: validateNearbySearch,
  head: () => ({
    meta: [
      { title: "Fun Near You — Sober Places Nearby" },
      {
        name: "description",
        content:
          "Real places near you worth an hour: art, music, food, parks, arcades and more.",
      },
      { property: "og:title", content: "Fun Near You" },
      {
        property: "og:description",
        content: "Real places worth the next hour, close by.",
      },
    ],
  }),
  component: Nearby,
});

const ideas = [
  "comedy club",
  "museum",
  "art gallery",
  "live music venue",
  "open mic",
  "bowling alley",
  "roller skating rink",
  "arcade",
  "escape room",
  "pottery or art class",
  "dessert shop",
  "coffee shop",
  "park",
  "climbing gym",
  "bookstore",
  "night market",
];

function pickQuery(profile: Profile, n: number) {
  const pool = profile.interests.includes("move")
    ? ideas
    : ideas.filter((i) => i !== "climbing gym");
  const filtered = pool.filter(
    (i) => !profile.rejected.some((r) => r.toLowerCase().includes(i)),
  );
  const list = filtered.length ? filtered : pool;
  return list[n % list.length]!;
}

// Must stay identical to MEETING_QUERIES in src/lib/venue-safety.ts (checked by a test).
const meetingQueries = [
  "AA meeting",
  "NA meeting",
  "SMART Recovery meeting",
  "recovery support group",
  "church recovery meeting",
  "community center support group",
];

function Nearby() {
  const { k } = Route.useSearch();
  // "meetings" travels in history state, not in the web address.
  const meetingsInState = useRouterState({ select: (s) => isMeetingsState(s.location.state) });
  // Read after load: history state is not available to the server render.
  const [meetings, setMeetings] = useState(false);
  useEffect(() => {
    setMeetings(k === "meetings" || meetingsInState);
  }, [k, meetingsInState]);
  const scenic = k === "scenic";
  const navigate = useNavigate();
  // An old link may still carry ?k=meetings: keep the view, clean the address.
  useEffect(() => {
    if (k !== "meetings") return;
    void navigate({ to: "/nearby", search: {}, state: meetingsState(), replace: true });
  }, [k, navigate]);
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [denied, setDenied] = useState(false);
  const [seed, setSeed] = useState(0);
  const [page, setPage] = useState(0);
  const [showTime, setShowTime] = useState(false);
  const [saved, setSaved] = useState<SavedSpot[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [locError, setLocError] = useState<"timeout" | "unavailable" | null>(null);
  const reqId = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    setProfile(loadProfile());
    setSaved(loadSavedSpots());
    setLoaded(true);
    return () => {
      mounted.current = false;
    };
  }, []);

  // Scenic drives need at least 30 minutes; nothing searches until the person picks 30 or 60.
  const scenicBlocked = scenic && (!loaded || profile.minutes < MIN_SCENIC_DRIVE_MINUTES);
  const maxMiles = scenic ? scenicMaxMiles(profile.minutes) : undefined;
  const shownTimes: readonly number[] = scenic ? SCENIC_TIME_OPTIONS : timeOptions;

  const ask = useServerFn(findNearby);
  const query = useMemo(
    () =>
      scenic
        ? SCENIC_QUERIES[seed % SCENIC_QUERIES.length]!
        : meetings
          ? meetingQueries[seed % meetingQueries.length]!
          : pickQuery(profile, seed),
    [profile, seed, meetings, scenic],
  );

  const requestLocation = () => {
    // Uses native iOS geolocation on device, browser geolocation elsewhere.
    // Only the latest request may update state; nothing updates after unmount.
    const id = ++reqId.current;
    void getPosition({ timeout: 10000 }).then((result) => {
      if (!mounted.current) return;
      const next = applyLocationResult(
        { coords, denied, locError },
        result,
        id,
        reqId.current,
      );
      if (id !== reqId.current) return;
      setCoords(next.coords);
      setDenied(next.denied);
      setLocError(next.locError);
    });
  };

  // Google Places content is held only while this screen shows it; never reused.
  const nearby = useQuery({
    ...mapsQueryOptions,
    enabled: !!coords && !scenicBlocked,
    queryKey: ([
      "nearby",
      coords ? coords.lat.toFixed(2) : "",
      coords ? coords.lng.toFixed(2) : "",
      query,
      9,
      true,
    ] as (string | number | boolean)[]).concat(scenic ? [maxMiles!] : []),
    queryFn: ({ signal }) =>
      ask({
        data: {
          lat: coords!.lat,
          lng: coords!.lng,
          query,
          radiusMeters: 16000, resultLimit: 9, includePhotos: true,
          ...(scenic ? { maxDistanceMiles: maxMiles } : {}),
        },
        signal,
      }),
  });

  const places = useMemo(
    () => (nearby.data?.places ?? []).filter((p) => !hidden.includes(p.id)),
    [nearby.data, hidden],
  );
  const state: "idle" | "loading" | "ok" | "needs_connection" | "key_restricted" | "error" =
    !coords || scenicBlocked
      ? "idle"
      : nearby.isPending
        ? "loading"
        : nearby.isError
          ? "error"
          : nearby.data
            ? nearby.data.status === "ok"
              ? "ok"
              : nearby.data.status
            : "loading";

  useEffect(() => {
    setPage(0);
    setHidden([]);
  }, [nearby.data]);

  const options = places.slice(page * 3, page * 3 + 3);


  const another = () => {
    const pages = Math.max(1, Math.ceil(places.length / 3));
    const next = (page + 1) % pages;
    setPage(next);
    if (next === 0) setSeed((s) => s + 1);
  };

  const pickTime = (t: number) => {
    const next = { ...profile, minutes: t };
    setProfile(next);
    saveProfile(next);
  };

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
      return;
    }
    navigate({ to: "/" });
  };

  return (
    <Screen>
      <TopBar title={scenic ? "Views near you" : meetings ? "Meetings near you" : "Fun near you"} />

      {scenicBlocked && loaded && (
        <div className="mx-5 rounded-3xl bg-surface p-5">
          <p className="text-base font-semibold">
            Give yourself at least 30 minutes for a scenic drive.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SCENIC_TIME_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => pickTime(t)}
                className="min-h-11 rounded-full bg-surface-2 px-5 py-2 text-sm font-semibold text-foreground"
              >
                {t} min
              </button>
            ))}
          </div>
          <div className="mt-3">
            <ActionButton tone="quiet" icon={ArrowLeft} onClick={goBack}>
              BACK
            </ActionButton>
          </div>
        </div>
      )}

      {!scenicBlocked && !coords && !denied && (
        <div className="mx-5 rounded-3xl bg-surface p-5">
          <p className="text-base font-semibold">Show me real places close by</p>
          {locError && (
            <p className="mt-1 text-sm text-muted-foreground">
              We couldn&apos;t get your location. Tap USE MY LOCATION to try again.
            </p>
          )}
          <div className="mt-1">
            <MapsLocationNotice />
          </div>
          <div className="mt-4">
            <ActionButton icon={MapPin} onClick={requestLocation}>
              USE MY LOCATION
            </ActionButton>
          </div>
        </div>
      )}

      {denied && (
        <p className="mx-5 rounded-2xl bg-surface p-4 text-sm text-muted-foreground">
          Location is off, so we can&apos;t show verified nearby places. Turn it on in your
          browser settings, or head back for ideas you can do right where you are.
        </p>
      )}

      {state === "loading" && (
        <LoadingMessage />
      )}

      {state === "needs_connection" && (
        <div className="mx-5 rounded-2xl bg-surface p-4 text-sm">
          <p className="font-semibold">Google Maps isn&apos;t connected yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Real nearby places need the Google Maps Platform connection (Places API New,
            with the server key allowed to call it). Until then we won&apos;t show made-up
            places.
          </p>
        </div>
      )}

      {(state === "error" || state === "key_restricted") && (
        <p className="mx-5 rounded-2xl bg-surface p-4 text-sm text-muted-foreground">
          {state === "key_restricted"
            ? "Google denied the request — the Maps key needs Places API access."
            : "Couldn't reach Google right now. Try again in a moment."}
        </p>
      )}

      {state === "ok" && options.length === 0 && (
        <p className="mx-5 text-sm text-muted-foreground">
          Nothing open nearby for that right now. Tap SOMETHING DIFFERENT.
        </p>
      )}


      {!scenicBlocked && options.length > 0 && (
        <div className="mx-5 mt-1 grid gap-4">
          {options.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-3xl bg-surface">
              {p.photo && (
                <div className="relative">
                  <img
                    src={p.photo}
                    alt=""
                    loading="lazy" decoding="async"
                    className="no-photo-lift h-40 w-full object-cover"
                  />
                  <div className="absolute inset-0 scrim" />
                </div>
              )}
              {p.photo && <PhotoAttribution meta={p.photoMeta} />}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-base font-semibold">{p.name}</p>
                  <button
                    type="button"
                    aria-label={
                      isSavedSpot(p.id, saved) ? "Remove saved spot" : "Save this spot"
                    }
                    aria-pressed={isSavedSpot(p.id, saved)}
                    onClick={() => setSaved(toggleSavedSpot(p.id))}
                    className="rounded-full bg-surface-2 p-2"
                  >
                    <Heart
                      className={
                        isSavedSpot(p.id, saved)
                          ? "size-4 fill-accent text-accent"
                          : "size-4 text-muted-foreground"
                      }
                    />
                  </button>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {[
                    p.description,
                    p.distanceMiles != null ? `${p.distanceMiles} mi` : null,
                    p.cost,
                    p.rating ? `${p.rating}★` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {p.address && (
                  <p className="mt-1 text-xs text-muted-foreground">{p.address}</p>
                )}
                {p.hours && <p className="mt-1 text-xs text-muted-foreground">{p.hours}</p>}
                {p.alcoholNotice && <p className="mt-1 text-xs text-muted-foreground">{ALCOHOL_NOTICE_TEXT}</p>}
                <PlaceAttributions items={p.attributions} />
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <a
                    href={
                      p.mapsUri ??
                      `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.address)}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-2xl bg-surface-2 py-3 text-xs font-semibold"
                  >
                    <Navigation className="size-5 text-primary" />
                    DIRECTIONS
                  </a>
                  {p.phone ? (
                    <a
                      href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
                      className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-2xl bg-surface-2 py-3 text-xs font-semibold"
                    >
                      <Phone className="size-5 text-accent" />
                      CALL
                    </a>
                  ) : (
                    <span className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-2xl bg-surface-2 py-3 text-xs font-semibold text-muted-foreground">
                      <Phone className="size-5" />
                      NO PHONE
                    </span>
                  )}
                  <a
                    href={p.website ?? p.mapsUri ?? "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-2xl bg-surface-2 py-3 text-xs font-semibold"
                  >
                    <Info className="size-5 text-primary" />
                    MORE INFO
                  </a>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {scenic ? (
                    <button
                      type="button"
                      onClick={() => {
                        markLiked(placeRef(p.id));
                        navigate({
                          to: "/hour",
                          search: { m: profile.minutes, a: SCENIC_TIMER_LABEL },
                        });
                      }}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-surface-2 py-2.5 text-xs font-semibold"
                    >
                      <Clock className="size-5 text-primary" />
                      START MY {profile.minutes} MIN
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        markLiked(placeRef(p.id));
                        setProfile(loadProfile());
                      }}
                      className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-surface-2 py-2.5 text-xs font-semibold"
                    >
                      <Check className="size-5 text-primary" />
                      TRY THIS
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      markRejected(placeRef(p.id));
                      setProfile(loadProfile());
                      setHidden((list) => [...list, p.id]);
                    }}
                    className="flex min-h-11 items-center justify-center gap-1.5 rounded-2xl bg-surface-2 py-2.5 text-xs font-semibold"
                  >
                    <Shuffle className="size-5 text-accent" />
                    NOT THIS
                  </button>
                </div>
              </div>
            </article>
          ))}
          <GoogleAttribution />
        </div>
      )}

      {saved.length > 0 && (
        <>
          <SectionTitle>Saved sober spots</SectionTitle>
          <div className="mx-5 rounded-3xl bg-surface/60 p-2">
            <div className="flex gap-3 overflow-x-auto pb-1">
              {saved.map((s) => (
                <SavedSpotCard
                  key={s.id}
                  id={s.id}
                  onRemove={() => setSaved(toggleSavedSpot(s.id))}
                />
              ))}
            </div>
            <div className="px-2 pt-1">
              <GoogleAttribution />
            </div>
          </div>
        </>
      )}

      {coords && !scenicBlocked && (
        <>
          <SectionTitle>Keep looking</SectionTitle>
          <div className="grid gap-2.5 px-5">
            <div className="grid grid-cols-2 gap-2.5">
              <ActionButton tone="quiet" icon={RefreshCw} onClick={another}>
                SHOW ME ANOTHER
              </ActionButton>
              <ActionButton
                tone="warm"
                icon={Shuffle}
                onClick={() => setSeed((s) => s + 1 + Math.floor(Math.random() * 5))}
              >
                SURPRISE ME
              </ActionButton>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <ActionButton
                tone="quiet"
                icon={Clock}
                onClick={() => setShowTime((v) => !v)}
              >
                CHANGE TIME
              </ActionButton>
              <ActionButton tone="quiet" icon={ArrowLeft} onClick={goBack}>
                BACK
              </ActionButton>
            </div>
            {showTime && (
              <div className="flex flex-wrap gap-2">
                {shownTimes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => pickTime(t)}
                    className={
                      t === profile.minutes
                        ? "rounded-full grad-calm px-4 py-2 text-xs font-semibold text-primary-foreground"
                        : "rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-foreground"
                    }
                  >
                    {t} min
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Screen>
  );
}

// Saved-spot details are looked up at most 3 at a time.
const detailsLimit = limitConcurrency(3);

/** Saved spots store only the Place ID; details are fetched fresh and never stored. */
function SavedSpotCard({ id, onRemove }: { id: string; onRemove: () => void }) {
  const fetchDetails = useServerFn(getPlaceDetails);
  const details = useQuery({
    ...mapsQueryOptions,
    queryKey: ["place-details", id],
    queryFn: ({ signal }) => detailsLimit(() => fetchDetails({ data: { id }, signal })),
  });
  const s = details.data?.status === "ok" ? details.data.place : null;
  const unavailable = !details.isPending && !s;

  return (
    <div className="w-40 shrink-0 overflow-hidden rounded-3xl bg-surface">
      {s?.photo ? (
        <img src={s.photo} alt="" loading="lazy" decoding="async" className="h-20 w-full object-cover" />
      ) : (
        <div className="h-20 w-full grad-calm" />
      )}
      {s?.photo ? <PhotoAttribution meta={s.photoMeta} /> : null}
      <div className="p-3">
        <p className="truncate text-xs font-semibold">
          {s ? s.name : unavailable ? "This place isn't available right now" : "Loading…"}
        </p>
        {s ? <PlaceAttributions items={s.attributions} /> : null}
        <div className="mt-2 flex items-center gap-2">
          {s ? (
            <a
              href={
                s.mapsUri ??
                `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address || s.name)}`
              }
              target="_blank"
              rel="noreferrer"
              aria-label={`Directions to ${s.name}`}
              className="rounded-xl bg-surface-2 p-2"
            >
              <Navigation className="size-4 text-primary" />
            </a>
          ) : null}
          {s?.phone ? (
            <a
              href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}
              aria-label={`Call ${s.name}`}
              className="rounded-xl bg-surface-2 p-2"
            >
              <Phone className="size-4 text-accent" />
            </a>
          ) : null}
          <button
            type="button"
            aria-label={s ? `Remove ${s.name}` : "Remove saved spot"}
            onClick={onRemove}
            className="ml-auto rounded-xl bg-surface-2 p-2"
          >
            <Heart className="size-4 fill-accent text-accent" />
          </button>
        </div>
      </div>
    </div>
  );
}
