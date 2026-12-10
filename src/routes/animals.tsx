import { PlusRoute } from "@/components/PlusRoute";
import { ALCOHOL_NOTICE_TEXT } from "@/lib/venue-safety";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Clock,
  Info,
  MapPin,
  Navigation,
  PawPrint,
  Phone,
  Shuffle,
  Sparkles,
} from "lucide-react";
import animalsImg from "@/assets/animals.jpg";
import petStoreImg from "@/assets/activities/pet-store.jpg.asset.json";
import { photoFor } from "@/lib/activity-photo";
import { dedupePhotos } from "@/lib/dedupe-photos";
import dogpark from "@/assets/dogpark.jpg";
import catcafe from "@/assets/catcafe.jpg";
import shelter from "@/assets/shelter.jpg";
import outsideImg from "@/assets/outside.jpg";
import { AN_LIBRARY_IDEAS, animalIdeaFits } from "@/lib/library/animals";
import { isRetired } from "@/lib/library/retired";
import {
  ActionButton,
  LoadingMessage,
  Screen,
  SectionTitle,
  TopBar,
  WhyChip,
  AltPicks, Pic } from "@/components/visual";
import { generateAnimalIdeas } from "@/lib/animals.functions";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { buildAnimalsRequest, filterRepeats } from "@/lib/ai-payload";
import { findNearby, type NearbyPlace } from "@/lib/nearby.functions";
import { mapsQueryOptions } from "@/lib/maps-query";
import { AnimalDestinationAction } from "@/components/AnimalDestinationAction";
import { MapsLocationNotice } from "@/components/MapsLocationNotice";
import {
  GoogleAttribution,
  PhotoAttribution,
  PlaceAttributions,
} from "@/components/GoogleAttribution";
import {
  aiDisplayStep,
  defaultAnimalPrefs,
  loadAnimalPrefs,
  destinationQueryFor,
  nearbyQueries,
  petLabels,
  placeLabels,
  saveAnimalPrefs,
  vibeLabels,
  type AnimalPrefs,
  type Pet,
  type Place,
  type Vibe,
} from "@/lib/animals";
import {
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  saveProfile,
  timeOptions,
  whyTags,
  type Profile,
} from "@/lib/profile";

export const Route = createFileRoute("/animals")({
  head: () => ({
    meta: [
      { title: "Animal Lovers — Sober Ideas With Pets & Animals" },
      {
        name: "description",
        content:
          "Sober fun with animals — one good idea for the next hour: your pet, dog parks, cat cafés and shelters.",
      },
      { property: "og:title", content: "Animal Lovers" },
      {
        property: "og:description",
        content: "Comfort, joy and fun with animals — three ideas at a time.",
      },
    ],
  }),
  component: AnimalsRoute,
});

type Card = {
  id: string;
  title: string;
  caption: string;
  firstStep?: string;
  image: string;
  where: "home" | "out";
};

const homeIdeas: Card[] = [
  { where: "home", id: "brush-pet", title: "Brush your pet", caption: "5 min · slow hands, calm head", image: animalsImg },
  { where: "home", id: "teach-trick", title: "Teach one new trick", caption: "10 min · treats out, phone down", image: animalsImg },
  { where: "home", id: "pet-photos", title: "Photo shoot at home", caption: "10 min · window light works best", image: animalsImg },
  { where: "home", id: "draw-pet", title: "Draw your pet", caption: "15 min · badly is fine", image: animalsImg },
  { where: "home", id: "animal-videos", title: "Funny animal videos", caption: "5 min · pure distraction", image: catcafe },
];

const outIdeas: Card[] = [
  { where: "out", id: "dog-park", title: "Hit the dog park", caption: "30 min · other people's dogs count", image: dogpark },
  { where: "out", id: "cat-cafe", title: "Cat café stop", caption: "45 min · coffee and cats", image: catcafe },
  { where: "out", id: "shelter-visit", title: "Visit a shelter", caption: "30 min · walk a dog that needs it", image: shelter },
  { where: "out", id: "pet-store", title: "Wander a pet store", caption: "20 min · free entertainment", image: petStoreImg.url },
  { where: "out", id: "trail-walk", title: "Trail walk, leash on", caption: "45 min · fresh air resets it", image: dogpark },
];

const libImages = { animals: animalsImg, dogpark, outside: outsideImg, shelter } as const;

/** Library-pass ideas for these prefs: own-pet and species rules applied. */
function libraryCards(prefs: AnimalPrefs, where: "home" | "out"): Card[] {
  return AN_LIBRARY_IDEAS.filter((a) => a.where === where && animalIdeaFits(a, prefs.pet)).map((a) => ({
    where: a.where,
    id: a.id,
    title: a.title,
    caption: `${a.minutes} min · ${a.firstStep.charAt(0).toLowerCase()}${a.firstStep.slice(1)}`,
    image: libImages[a.image],
  }));
}

function fallbackCards(prefs: AnimalPrefs): Card[] {
  const inlineHome =
    prefs.pet === "none" ? homeIdeas.filter((c) => c.id === "animal-videos") : homeIdeas;
  const home = [...inlineHome, ...libraryCards(prefs, "home")].filter((c) => !isRetired(c.id));
  const out = [...outIdeas, ...libraryCards(prefs, "out")].filter((c) => !isRetired(c.id));
  if (prefs.place === "home") return home;
  if (prefs.place === "out") return out;
  return [...home, ...out];
}

function imageFor(where: "home" | "out", n: number) {
  if (where === "home") return animalsImg;
  return [dogpark, catcafe, shelter][n % 3]!;
}

function Chips<T extends string>({
  value,
  options,
  onPick,
}: {
  value: T;
  options: [T, string][];
  onPick: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 px-5">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onPick(v)}
          className={
            v === value
              ? "rounded-full grad-calm px-4 py-2 text-xs font-semibold text-primary-foreground"
              : "rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-foreground"
          }
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function AnimalsRoute() {
  return (
    <PlusRoute feature="animals">
      <Animals />
    </PlusRoute>
  );
}

function Animals() {
  const navigate = useNavigate();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [prefs, setPrefs] = useState<AnimalPrefs>(defaultAnimalPrefs);
  const [ready, setReady] = useState(false);
  const [page, setPage] = useState(0);
  const [batch, setBatch] = useState(0);
  const [showTime, setShowTime] = useState(false);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [denied, setDenied] = useState(false);
  const [placeSeed, setPlaceSeed] = useState(0);

  useEffect(() => {
    setProfile(loadProfile());
    setPrefs(loadAnimalPrefs());
    setReady(true);
  }, []);

  const setPref = (patch: Partial<AnimalPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    saveAnimalPrefs(next);
    setPage(0);
  };

  const askAi = useServerFn(generateAnimalIdeas);
  const { aiKey } = useAiConsent();
  const askNearby = useServerFn(findNearby);

  const ai = useQuery({
    enabled: ready,
    queryKey: [
      "animals",
      aiKey,
      prefs.pet,
      prefs.place,
      prefs.vibe,
      batch,
      profile.minutes,
      profile.budget,
      profile.energy,
      profile.body,
      profile.social,
      profile.mobility,
      profile.interests.join(","),
      profile.triggers.join(","),
    ],
    staleTime: aiStaleTime(30 * 60 * 1000),
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(signal, () => askAi({ data: buildAnimalsRequest(profile, prefs), signal }), {
        adventures: [],
        error: AI_OFF,
      }),
  });

  const cards: Card[] = useMemo(() => {
    const fromAi = filterRepeats(ai.data?.adventures ?? [], profile.rejected).map((a): Card => {
      const step = aiDisplayStep(a.where, a.firstStep);
      return {
        id: a.title,
        title: a.title,
        caption: a.why,
        ...(step ? { firstStep: step } : {}),
        // Real keyword match or the calm teal card; never by position.
        image: photoFor(`${a.title} ${a.why}`, step, undefined),
        where: a.where,
      };
    });
    const rest = fallbackCards(prefs);
    return fromAi.length ? [...fromAi, ...rest] : rest;
  }, [ai.data, prefs, profile.rejected]);

  // No photo twice on screen (header photo included): repeats become the calm teal card.
  const options = dedupePhotos(cards.slice(page * 3, page * 3 + 3), [animalsImg]);
  const [selected, setSelected] = useState(0);
  const [surprised, setSurprised] = useState(false);
  const current = options[Math.min(selected, options.length - 1)];
  const alts = options.filter((_, n) => n !== Math.min(selected, options.length - 1));

  /** Jump somewhere they wouldn't have picked, anywhere in the deck. */
  const surpriseMe = () => {
    if (cards.length < 2) return;
    const currentIndex = page * 3 + Math.min(selected, options.length - 1);
    let n = Math.floor(Math.random() * cards.length);
    if (n === currentIndex) n = (n + 1) % cards.length;
    setPage(Math.floor(n / 3));
    setSelected(n % 3);
    setSurprised(true);
  };

  const somethingDifferent = () => {
    if (current) markRejected(current.id);
    setSurprised(false);
    setProfile(loadProfile());
    setSelected(0);
    const pages = Math.max(1, Math.ceil(cards.length / 3));
    if (page + 1 < pages) {
      setPage(page + 1);
      return;
    }
    setPage(0);
    setBatch((b) => b + 1);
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

  const [destQuery, setDestQuery] = useState<string | null>(null);
  const query = useMemo(() => {
    if (destQuery) return destQuery;
    const list = nearbyQueries(prefs);
    return list[placeSeed % list.length]!;
  }, [prefs, placeSeed, destQuery]);

  /** Point the places section at this idea. Never asks for location. */
  const findNearCurrent = () => {
    if (!current) return;
    setDestQuery(destinationQueryFor(current, prefs));
    const el = document.getElementById("animal-places");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.focus({ preventScroll: true });
  };

  const requestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setDenied(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setDenied(true),
      { timeout: 10000 },
    );
  };

  // Cached per rough location + search so reopening doesn't re-hit Maps.
  const nearby = useQuery({
    enabled: !!coords,
    queryKey: [
      "nearby",
      coords ? coords.lat.toFixed(2) : "",
      coords ? coords.lng.toFixed(2) : "",
      query,
      3,
      true,
    ],
    ...mapsQueryOptions,
    queryFn: ({ signal }) =>
      askNearby({
        data: { lat: coords!.lat, lng: coords!.lng, query, radiusMeters: 16000, resultLimit: 3, includePhotos: true },
        signal,
      }),
  });

  const places = nearby.data?.places ?? [];
  const placeState: "idle" | "loading" | "ok" | "needs_connection" | "key_restricted" | "error" =
    !coords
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

  return (
    <Screen>
      <AiChoiceHost />
      <TopBar title="Animal lovers" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={animalsImg}
          alt="Adult at home with a dog and a cat"
          loading="lazy" decoding="async"
          width={1024}
          height={768}
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <span className="absolute top-3 left-3 flex size-11 items-center justify-center rounded-full bg-background/55 backdrop-blur-sm">
          <PawPrint className="size-5 text-primary" />
        </span>

        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Let an animal carry this hour.
        </p>
      </section>

      <SectionTitle>Your pet</SectionTitle>
      <Chips<Pet>
        value={prefs.pet}
        options={(Object.keys(petLabels) as Pet[]).map((k) => [k, petLabels[k]])}
        onPick={(pet) => setPref({ pet })}
      />

      <SectionTitle>Home or out</SectionTitle>
      <Chips<Place>
        value={prefs.place}
        options={(Object.keys(placeLabels) as Place[]).map((k) => [k, placeLabels[k]])}
        onPick={(place) => setPref({ place })}
      />

      <SectionTitle>Vibe</SectionTitle>
      <Chips<Vibe>
        value={prefs.vibe}
        options={(Object.keys(vibeLabels) as Vibe[]).map((k) => [k, vibeLabels[k]])}
        onPick={(vibe) => setPref({ vibe })}
      />

      {current && (
        <>
          <section className="relative mx-5 mt-7 overflow-hidden rounded-3xl">
            <Pic src={current.image} className="h-60 w-full object-cover" />
            <div className="absolute inset-0 scrim" />
            {ai.isFetching && (
              <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5 text-primary" />
                Finding animal ideas
              </span>
            )}
            {surprised && !ai.isFetching && (
              <span className="absolute top-3 right-3 flex animate-pop-in items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5 text-accent" />
                Didn't see that coming
              </span>
            )}

            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-xl font-semibold">{current.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{current.caption}</p>
              <WhyChip tags={whyTags(profile)} />
            </div>
          </section>

          <AltPicks
            items={alts.map((c) => ({ id: c.id, title: c.title, image: c.image }))}
            onPick={(id) => {
              const n = options.findIndex((c) => c.id === id);
              if (n < 0) return;
              setSurprised(false);
              setSelected(n);
            }}
          />

          {current.firstStep && (
            <p className="mx-5 mt-3 rounded-2xl bg-surface p-4 text-sm">
              <span className="text-xs font-semibold tracking-wide text-primary">
                START HERE
              </span>
              <br />
              {current.firstStep}
            </p>
          )}

          <div className="mt-4 grid gap-2.5 px-5">
            <ActionButton
              icon={Check}
              onClick={() => {
                markLiked(current.id);
                navigate({
                  to: "/hour",
                  search: { m: profile.minutes, a: current.title },
                });
              }}
            >
              TRY THIS
            </ActionButton>
            <AnimalDestinationAction where={current.where} onFind={findNearCurrent} />
            <ActionButton tone="warm" icon={Shuffle} onClick={somethingDifferent}>
              SOMETHING DIFFERENT
            </ActionButton>
            <ActionButton tone="quiet" icon={Sparkles} onClick={surpriseMe}>
              SURPRISE ME
            </ActionButton>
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
                {timeOptions.map((t) => (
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

          {options.length > 1 && (
            <>
              <SectionTitle>Your picks</SectionTitle>
              <div className="grid grid-cols-3 gap-3 px-5">
                {options.map((c, n) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelected(n)}
                    className="relative overflow-hidden rounded-2xl text-left"
                  >
                    <Pic src={c.image} className="aspect-square w-full object-cover" />
                    <div className="absolute inset-0 scrim" />
                    <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-sm font-semibold">
                      {c.title}
                    </span>

                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}

      <section id="animal-places" tabIndex={-1} className="scroll-mt-4 outline-none">
      <SectionTitle
        action={
          coords ? (
            <button
              type="button"
              onClick={() => {
                setDestQuery(null);
                setPlaceSeed((s) => s + 1);
              }}
              className="text-xs font-semibold tracking-wide text-primary uppercase"
            >
              Show me another
            </button>
          ) : undefined
        }
      >
        Animal places near you
      </SectionTitle>

      {!coords && !denied && (
        <div className="mx-5 rounded-3xl bg-surface p-5">
          <p className="text-base font-semibold">Real animal spots close by</p>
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
          Location is off, so we can&apos;t show verified places. The ideas above still work
          right where you are.
        </p>
      )}

      {placeState === "loading" && (
        <LoadingMessage />
      )}

      {placeState === "needs_connection" && (
        <div className="mx-5 rounded-2xl bg-surface p-4 text-sm">
          <p className="font-semibold">Google Maps isn&apos;t connected yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Real nearby places need the Google Maps Platform connection (Places API New,
            server key allowed to call it). Until then we won&apos;t show made-up places.
          </p>
        </div>
      )}

      {(placeState === "error" || placeState === "key_restricted") && (
        <p className="mx-5 rounded-2xl bg-surface p-4 text-sm text-muted-foreground">
          {placeState === "key_restricted"
            ? "Google denied the request — the Maps key needs Places API access."
            : "Couldn't reach Google right now. Try again in a moment."}
        </p>
      )}

      {placeState === "ok" && places.length === 0 && (
        <p className="mx-5 text-sm text-muted-foreground">
          Nothing open nearby for that right now. Tap SOMETHING DIFFERENT.
        </p>
      )}


      {places.length > 0 && (
        <div className="mx-5 mt-1 grid gap-4">
          {places.slice(0, 3).map((p) => (
            <article key={p.id} className="overflow-hidden rounded-3xl bg-surface">
              {p.photo && (
                <div className="relative">
                  <img src={p.photo} alt="" loading="lazy" decoding="async" className="no-photo-lift h-40 w-full object-cover" />
                  <div className="absolute inset-0 scrim" />
                </div>
              )}
              {p.photo && <PhotoAttribution meta={p.photoMeta} />}
              <div className="p-4">
                <p className="text-base font-semibold">{p.name}</p>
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
                {p.address && <p className="mt-1 text-xs text-muted-foreground">{p.address}</p>}
                {p.hours && <p className="mt-1 text-xs text-muted-foreground">{p.hours}</p>}
                {p.alcoholNotice && <p className="mt-1 text-xs text-muted-foreground">{ALCOHOL_NOTICE_TEXT}</p>}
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
                <PlaceAttributions items={p.attributions} />
              </div>
            </article>
          ))}
          <GoogleAttribution />
        </div>
      )}
      </section>
    </Screen>
  );
}
