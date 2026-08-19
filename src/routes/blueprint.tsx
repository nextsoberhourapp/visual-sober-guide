import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  Map,
  Car,
  Users,
  CupSoda,
  MessageSquare,
  Sparkles,
  MapPin,
} from "lucide-react";
import blueprint from "@/assets/blueprint.jpg";
import gameday from "@/assets/gameday.jpg";
import mocktails from "@/assets/mocktails.jpg";
import support from "@/assets/support.jpg";
import activities from "@/assets/activities.jpg";
import weddingImg from "@/assets/wedding.jpg";
import workdinnerImg from "@/assets/workdinner.jpg";
import rideImg from "@/assets/ride.jpg";
import exitlineImg from "@/assets/exitline.jpg";
import {
  DisclaimerButton,
  ImageRow,
  LinkButton,
  LoadingMessage,
  PhotoCard,
  Screen,
  SectionTitle,
  SpeakButton,
  TopBar,
} from "@/components/visual";
import { generateAdventures } from "@/lib/adventures.functions";
import { findNearby } from "@/lib/nearby.functions";
import {
  defaultProfile,
  loadProfile,
  smsHref,
  type Profile,
} from "@/lib/profile";
import { rankedFor } from "@/lib/activity-images";
import { photoFor } from "@/lib/activity-photo";
import { drinks, simpleDrinks, loadDrinkTrigger } from "@/lib/drinks";
import { plainTitle, plainLine } from "@/lib/plain-title";

export const Route = createFileRoute("/blueprint")({
  head: () => ({
    meta: [
      { title: "Blueprint — Prepare Before the Event" },
      {
        name: "description",
        content:
          "Build a simple plan ahead of a wedding, tailgate or dinner: your drink, your ride, your exit.",
      },
      { property: "og:title", content: "Blueprint" },
      { property: "og:description", content: "Decide now, not there." },
    ],
  }),
  component: Blueprint,
});

type Window = "hours" | "tonight" | "custom";

const windowLabels: Record<Window, string> = {
  hours: "Next few hours",
  tonight: "Tonight",
  custom: "Custom time",
};

const NEARBY_QUERY = "fun things to do tonight, coffee, park, activities";

function Blueprint() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [win, setWin] = useState<Window | null>(null);
  const [customHours, setCustomHours] = useState(2);
  const [safeDrinks, setSafeDrinks] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
    setSafeDrinks(loadDrinkTrigger());
    setReady(true);
  }, []);

  const askAi = useServerFn(generateAdventures);
  const askNearby = useServerFn(findNearby);

  const minutes = win === "custom" ? Math.min(60, customHours * 60) : 60;

  const ai = useQuery({
    enabled: ready && win !== null,
    queryKey: [
      "blueprint-plan",
      win ?? "none",
      minutes,
      profile.mood,
      profile.energy,
      profile.body,
      profile.social,
      profile.budget,
      profile.interests.join(","),
      profile.triggers.join(","),
    ],
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      askAi({
        data: {
          mood: profile.mood,
          energy: profile.energy,
          body: profile.body,
          minutes,
          budget: profile.budget,
          social: profile.social,
          mobility: profile.mobility,
          spiritual: profile.spiritual,
          triggers: profile.triggers,
          interests: profile.interests,
          liked: profile.liked.slice(-8),
          rejected: profile.rejected.slice(-12),
          cat: null,
        },
      signal,
      }),
  });

  // Only ever asks for location when the browser already granted permission.
  useEffect(() => {
    if (!win || typeof navigator === "undefined" || !navigator.geolocation) return;
    let cancelled = false;
    const run = async () => {
      try {
        const perm = await navigator.permissions?.query({
          name: "geolocation" as PermissionName,
        });
        if (!perm || perm.state !== "granted") return;
        navigator.geolocation.getCurrentPosition((pos) => {
          if (cancelled) return;
          setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
      } catch {
        /* location stays off */
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [win]);

  // Shared cache with the other place screens: same area, same answer.
  const nearbyQuery = useQuery({
    enabled: !!coords && !!win,
    queryKey: [
      "nearby",
      coords ? coords.lat.toFixed(2) : "",
      coords ? coords.lng.toFixed(2) : "",
      NEARBY_QUERY,
    ],
    staleTime: 10 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      askNearby({
        data: {
          lat: coords!.lat,
          lng: coords!.lng,
          query: NEARBY_QUERY,
          radiusMeters: 16000,
        },
        signal,
      }),
  });

  const places = (nearbyQuery.data?.places ?? []).slice(0, 2);

  const fallback = useMemo(() => rankedFor(profile), [profile]);

  const doIdeas = useMemo(() => {
    const fromAi = (ai.data?.adventures ?? []).slice(0, 2).map((a) => ({
      id: a.title,
      title: plainTitle(a.title),
      caption: `${a.planAhead ? "Plan this soon · " : ""}${plainLine(a.why)}`,
      image: photoFor(a.title, a.firstStep, a.cat),
    }));
    if (fromAi.length) return fromAi;
    return fallback.slice(0, 2).map((s) => ({
      id: s.id,
      title: s.title,
      caption: s.caption,
      image: s.image,
    }));
  }, [ai.data, fallback]);

  const drink = useMemo(() => {
    const list = safeDrinks ? simpleDrinks : drinks;
    return list[Math.floor(Math.random() * list.length)] ?? list[0]!;
  }, [safeDrinks, win]);

  const person = profile.contacts.find((c) => c.phone.trim().length > 0);

  const planText = [
    `Your plan for ${win ? windowLabels[win].toLowerCase() : ""}.`,
    ...doIdeas.map((d) => `${d.title}. ${d.caption}`),
    drink ? `Something to drink: ${drink.name}. ${drink.build}.` : "",
    person ? `If it gets loud, text ${person.name}.` : "Pick a safe person to text.",
    "Ride home: Uber or Lyft.",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Screen>
      <TopBar title="Blueprint" />

      <div className="px-5 pb-3">
        <DisclaimerButton />
      </div>

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={blueprint}
          alt="Notebook and phone on a desk"
          loading="lazy" decoding="async"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
          <Map className="size-5 text-primary" />
          <p className="text-lg font-semibold">Decide now, not there.</p>
        </div>
      </section>

      <SectionTitle>Plan for when?</SectionTitle>
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-5">
        {(["hours", "tonight", "custom"] as Window[]).map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setWin(w)}
            className={
              w === win
                ? "min-h-11 shrink-0 rounded-full grad-calm px-5 text-sm font-semibold text-primary-foreground"
                : "min-h-11 shrink-0 rounded-full bg-surface-2 px-5 text-sm font-semibold text-foreground"
            }
          >
            {windowLabels[w]}
          </button>
        ))}
      </div>

      {win === "custom" ? (
        <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto px-5">
          {[1, 2, 3, 4, 6].map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setCustomHours(h)}
              className={
                h === customHours
                  ? "min-h-11 shrink-0 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground"
                  : "min-h-11 shrink-0 rounded-full bg-surface px-4 text-xs font-semibold text-muted-foreground"
              }
            >
              {h} hr
            </button>
          ))}
        </div>
      ) : null}

      {win ? (
        ai.isFetching && !doIdeas.length ? (
          <LoadingMessage message="Building your plan… please wait while we finish loading." />
        ) : (
          <>
            <SectionTitle
              action={<SpeakButton text={planText} label="Read my plan aloud" />}
            >
              Your plan
            </SectionTitle>
            <div className="grid grid-cols-2 gap-3 px-5">
              {doIdeas.map((d) => (
                <PhotoCard
                  key={d.id}
                  to="/pick"
                  image={d.image}
                  title={d.title}
                  caption={d.caption}
                  icon={Sparkles}
                />
              ))}
              {drink ? (
                <PhotoCard
                  to="/mocktails"
                  image={drink.image}
                  title={drink.name}
                  caption={drink.build}
                  icon={CupSoda}
                />
              ) : null}
              <PhotoCard
                to="/support"
                image={support}
                title={person ? `Text ${person.name}` : "Pick my person"}
                caption={person?.role ?? "Add a safe person"}
                icon={Users}
              />
            </div>

            {places.length ? (
              <div className="grid gap-2.5 px-5 pt-3">
                {places.map((p) => (
                  <a
                    key={p.id}
                    href={p.mapsUri ?? "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-[3.5rem] items-center gap-2.5 rounded-2xl bg-surface px-4 py-3"
                  >
                    <MapPin className="size-4 shrink-0 text-primary" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {p.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {p.distanceMiles != null ? `${p.distanceMiles} mi away` : p.address}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            ) : null}

            <div className="mt-3 flex gap-2.5 px-5">
              <a
                href="https://m.uber.com/ul/"
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
              >
                <Car className="size-4 text-muted-foreground" /> Uber
              </a>
              <a
                href="https://ride.lyft.com/"
                target="_blank"
                rel="noreferrer"
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
              >
                <Car className="size-4 text-muted-foreground" /> Lyft
              </a>
              {person ? (
                <a
                  href={smsHref(person.phone, "Hey — can you check in on me tonight?")}
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
                >
                  <MessageSquare className="size-4 text-muted-foreground" /> Text
                </a>
              ) : (
                <Link
                  to="/support"
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
                >
                  <MessageSquare className="size-4 text-muted-foreground" /> Text
                </Link>
              )}
            </div>
          </>
        )
      ) : null}

      <SectionTitle>Your four choices</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/mocktails" image={mocktails} title="My drink" icon={CupSoda} />
        <PhotoCard to="/support" image={support} title="My person" icon={Users} />
        <PhotoCard to="/leave" image={exitlineImg} title="My exit line" icon={MessageSquare} />
        <PhotoCard to="/support" image={rideImg} title="My ride" icon={Car} />
      </div>

      <SectionTitle>Coming up</SectionTitle>
      <ImageRow
        items={[
          { image: gameday, title: "Saturday game", caption: "Plan ready", to: "/gameday" },
          { image: workdinnerImg, title: "Work dinner", caption: "Add a plan", to: "/pick", search: { k: "social" } },
          { image: weddingImg, title: "Wedding", caption: "Add a plan", to: "/pick", search: { k: "social" } },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/profile" icon={Map}>
          Save my blueprint
        </LinkButton>
      </div>
    </Screen>
  );
}
