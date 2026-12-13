import { freePassState } from "@/lib/free-pass";
import { ALCOHOL_NOTICE_TEXT } from "@/lib/venue-safety";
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
import sparklingCitrus from "@/assets/drinks/sparkling-citrus.jpg";
import support from "@/assets/support.jpg";
import activities from "@/assets/activities.jpg";
import rideImg from "@/assets/ride.jpg";
import exitlineImg from "@/assets/exitline.jpg";
import {
  DisclaimerButton,
  LinkButton,
  LoadingMessage,
  PhotoCard,
  Screen,
  SectionTitle,
  SpeakButton,
  TopBar,
} from "@/components/visual";
import { generateAdventures } from "@/lib/adventures.functions";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { buildAdventuresRequest, filterRepeats } from "@/lib/ai-payload";
import { findNearby } from "@/lib/nearby.functions";
import { mapsQueryOptions } from "@/lib/maps-query";
import { buildPlanText } from "@/lib/plan-text";
import { MapsLocationNotice } from "@/components/MapsLocationNotice";
import { GoogleAttribution, PlaceAttributions } from "@/components/GoogleAttribution";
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
import { PlusGate } from "@/components/PlusGate";
import { usePlusAccess } from "@/lib/access";
import { cleanName, defaultPlanName, savePlan, type SavePlanInput, type SaveResult } from "@/lib/saved-plans";

export const Route = createFileRoute("/blueprint")({
  head: () => ({
    meta: [
      { title: "Blueprint — Prepare Before the Event" },
      {
        name: "description",
        content:
          "Decide now, not there. Your drink, your ride, your exit.",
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
  const { aiKey } = useAiConsent();
  const askNearby = useServerFn(findNearby);

  const minutes = win === "custom" ? Math.min(60, customHours * 60) : 60;

  const ai = useQuery({
    enabled: ready && win !== null,
    queryKey: [
      "blueprint-plan",
      aiKey,
      win ?? "none",
      minutes,
      profile.energy,
      profile.body,
      profile.social,
      profile.budget,
      profile.interests.join(","),
      profile.triggers.join(","),
    ],
    staleTime: aiStaleTime(30 * 60 * 1000),
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () => askAi({ data: buildAdventuresRequest(profile, { minutes }), signal }),
        { adventures: [], error: AI_OFF },
      ),
  });

  // Location is requested only after an explicit tap, below the Maps notice.
  const [locDenied, setLocDenied] = useState(false);
  const requestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocDenied(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocDenied(true),
      { timeout: 10000 },
    );
  };

  const nearbyQuery = useQuery({
    ...mapsQueryOptions,
    enabled: !!coords && !!win,
    queryKey: [
      "nearby",
      coords ? coords.lat.toFixed(2) : "",
      coords ? coords.lng.toFixed(2) : "",
      NEARBY_QUERY,
      2,
      false,
    ],
    queryFn: ({ signal }) =>
      askNearby({
        data: {
          lat: coords!.lat,
          lng: coords!.lng,
          query: NEARBY_QUERY,
          radiusMeters: 16000, resultLimit: 2, includePhotos: false,
        },
        signal,
      }),
  });

  const places = (nearbyQuery.data?.places ?? []).slice(0, 2);

  const fallback = useMemo(() => rankedFor(profile), [profile]);

  const doIdeas = useMemo(() => {
    const fromAi = filterRepeats(ai.data?.adventures ?? [], profile.rejected)
      .slice(0, 2)
      .map((a) => ({
        id: a.title,
        title: plainTitle(a.title),
        caption: `${a.planAhead ? "Plan this soon · " : ""}${plainLine(a.why)}`,
        image: photoFor(a.title, a.firstStep, a.cat),
        category: a.cat,
      }));
    if (fromAi.length) return fromAi;
    return fallback.slice(0, 2).map((s) => ({
      id: s.id,
      title: s.title,
      caption: s.caption,
      image: s.image,
      category: s.cat,
    }));
  }, [ai.data, fallback, profile.rejected]);

  const drink = useMemo(() => {
    const list = safeDrinks ? simpleDrinks : drinks;
    return list[Math.floor(Math.random() * list.length)] ?? list[0]!;
  }, [safeDrinks, win]);

  const person = profile.contacts.find((c) => c.phone.trim().length > 0);

  // Built only from non-Maps inputs; places are never spoken.
  const planText = buildPlanText({
    windowLabel: win ? windowLabels[win] : "",
    ideas: doIdeas,
    drink: drink ?? null,
    hasPerson: Boolean(person),
  });

  return (
    <Screen>
      <AiChoiceHost />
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
        <div className="flex items-center gap-2 bg-surface p-4">
          <Map className="size-5 text-primary" />
          <p className="text-lg font-semibold text-foreground">Decide now, not there.</p>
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
          <LoadingMessage />
        ) : (
          <>
            <SectionTitle
              action={<SpeakButton text={planText} label="Read my plan aloud" />}
            >
              Your plan
            </SectionTitle>
            <div className="grid grid-cols-2 items-stretch gap-3 px-5">
              {doIdeas.map((d) => (
                <PhotoCard
                  captionBelow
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
                  captionBelow
                  to="/mocktails"
                  state={freePassState("/mocktails")}
                  image={drink.image}
                  title={drink.name}
                  caption={drink.build}
                  icon={CupSoda}
                />
              ) : null}
              <PhotoCard
                  captionBelow
                to="/support"
                image={support}
                title={person ? `Text ${person.name}` : "Pick my person"}
                caption={person?.role ?? "Add a safe person"}
                icon={Users}
              />
            </div>

            {!coords ? (
              <div className="mx-5 mt-3 grid gap-2 rounded-2xl bg-surface p-4">
                <MapsLocationNotice />
                <button
                  type="button"
                  onClick={requestLocation}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-surface-2 text-sm font-semibold"
                >
                  <MapPin className="size-4 text-primary" />
                  {locDenied ? "Location off — tap to try again" : "Show places near me"}
                </button>
              </div>
            ) : places.length ? (
              <div className="mx-5 mt-3 grid gap-2.5 rounded-2xl bg-surface p-3">
                {places.map((p) => (
                  <div key={p.id} className="rounded-2xl bg-surface-2 px-4 py-3">
                    <a
                      href={p.mapsUri ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-[2.5rem] items-center gap-2.5"
                    >
                      <MapPin className="size-4 shrink-0 text-primary" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold">
                          {p.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {p.distanceMiles != null ? `${p.distanceMiles} mi away` : p.address}
                        </span>
                        {p.alcoholNotice && (
                          <span className="block text-xs text-muted-foreground">{ALCOHOL_NOTICE_TEXT}</span>
                        )}
                      </span>
                    </a>
                    <PlaceAttributions items={p.attributions} />
                  </div>
                ))}
                <GoogleAttribution />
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

            <SavePlanSection
              input={{
                windowLabel: win ? windowLabels[win] : "",
                minutes,
                ideas: doIdeas.map((d) => ({ title: d.title, caption: d.caption, category: d.category })),
                drink: drink ? { name: drink.name, build: drink.build } : null,
              }}
            />
          </>
        )
      ) : null}

      <SectionTitle>Your four choices</SectionTitle>
      <div className="grid grid-cols-2 items-stretch gap-3 px-5">
        <PhotoCard captionBelow to="/mocktails" state={freePassState("/mocktails")} image={sparklingCitrus} title="My drink" icon={CupSoda} />
        <PhotoCard captionBelow to="/support" image={support} title="My person" icon={Users} />
        <PhotoCard captionBelow to="/leave" image={exitlineImg} title="My exit line" icon={MessageSquare} />
        <PhotoCard captionBelow to="/support" image={rideImg} title="My ride" icon={Car} />
      </div>

      <div className="px-5 pt-6">
        <LinkButton to="/plans" icon={Map}>
          My saved plans
        </LinkButton>
      </div>
    </Screen>
  );
}

export const SAVE_PLAN_PREVIEW = {
  title: "Save this plan",
  line: "Keep your plans ready for the moments that test you.",
};

/** Only this box is Plus; building the plan above stays free. */
export function SavePlanSection({ input }: { input: SavePlanInput }) {
  const access = usePlusAccess();
  return (
    <div className="mx-5 mt-4">
      <PlusGate feature="savedPlans" preview={SAVE_PLAN_PREVIEW}>
        {access.level === "plus" ? <SavePlanBox input={input} /> : null}
      </PlusGate>
    </div>
  );
}

function SavePlanBox({ input }: { input: SavePlanInput }) {
  const [name, setName] = useState(() => defaultPlanName(input.windowLabel));
  const [result, setResult] = useState<SaveResult | null>(null);
  return (
    <SavePlanForm
      name={name}
      result={result}
      onName={(v) => {
        setName(v);
        setResult(null);
      }}
      onSave={() => setResult(savePlan({ ...input, name: cleanName(name, input.windowLabel) }))}
    />
  );
}

export function SavePlanForm({
  name,
  result,
  onName,
  onSave,
}: {
  name: string;
  result: SaveResult | null;
  onName: (v: string) => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-3 rounded-3xl bg-surface p-5">
      <h3 className="text-lg font-semibold">Save this plan</h3>
      <label className="block text-sm text-muted-foreground">
        Plan name
        <input
          value={name}
          maxLength={40}
          onChange={(e) => onName(e.target.value)}
          className="mt-1 block min-h-12 w-full rounded-2xl bg-surface-2 px-4 text-base text-foreground"
        />
      </label>
      <button
        type="button"
        onClick={onSave}
        className="flex min-h-12 w-full items-center justify-center rounded-2xl grad-calm text-base font-semibold text-primary-foreground"
      >
        Save
      </button>
      {result?.ok ? (
        <p role="status" className="text-base">
          Saved to My saved plans.{" "}
          <Link to="/plans" className="font-semibold text-primary underline">
            Open My saved plans
          </Link>
        </p>
      ) : result?.reason === "limit" ? (
        <p role="status" className="text-base">You have 20 saved plans. Delete one to save another.</p>
      ) : result?.reason === "error" ? (
        <p role="status" className="text-base">This phone couldn't save the plan. Please try again.</p>
      ) : null}
    </div>
  );
}
