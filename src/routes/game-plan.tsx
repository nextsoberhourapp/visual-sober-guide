import { PlusRoute } from "@/components/PlusRoute";
import halftimeLapImg from "@/assets/activities/halftime-lap.jpg.asset.json";
import stadiumFoodRunImg from "@/assets/activities/stadium-food-run.jpg.asset.json";
import hostMocktailsImg from "@/assets/activities/host-mocktails.jpg.asset.json";
import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Car,
  Check,
  ChevronRight,
  Home,
  LifeBuoy,
  Phone,
  RefreshCw,
  Sparkles,
  Trophy,
  Tv,
  User,
  Users,
  Utensils,
  UsersRound,
  Briefcase,
  Heart,
  type LucideIcon,
} from "lucide-react";
import { plainTitle, plainLine } from "@/lib/plain-title";
import { ActionButton, AppLogo, LoadingMessage, Screen, SpeakButton, Pic } from "@/components/visual";
import { generateAdventures } from "@/lib/adventures.functions";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { buildAdventuresRequest, filterRepeats } from "@/lib/ai-payload";
import stayInSeatsImg from "@/assets/gameday/stay-in-the-seats.jpg";
import sparklingCitrusImg from "@/assets/drinks/sparkling-citrus.jpg";
import mintLimeSodaImg from "@/assets/drinks/mint-lime-soda.jpg";
import { CALM_CARD } from "@/lib/calm-card";
import { photoFor } from "@/lib/activity-photo";
import { dedupePhotos } from "@/lib/dedupe-photos";
import activitiesImg from "@/assets/activities.jpg";
import supportImg from "@/assets/support.jpg";
import bowlingImg from "@/assets/bowling.jpg";
import outsideImg from "@/assets/outside.jpg";
import watchingAtHomeImg from "@/assets/gameday/watching-at-home.jpg.asset.json";
import coolerImg from "@/assets/gameday/bring-your-own-cooler.jpg.asset.json";
import restaurantImg from "@/assets/gameday/restaurant.jpg.asset.json";
import sportsBarImg from "@/assets/gameday/sports-bar.jpg.asset.json";
import { GP_LIBRARY_PLAYS, playGroupFor } from "@/lib/library/game-plan";
import { isRetired } from "@/lib/library/retired";
import {
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  saveProfile,
  type Profile,
} from "@/lib/profile";

export const Route = createFileRoute("/game-plan")({
  head: () => ({
    meta: [
      { title: "Game Plan — Me At The Game, Sober" },
      {
        name: "description",
        content:
          "Four quick taps, then three sober plays for the game you're at right now.",
      },
      { property: "og:title", content: "Game Plan" },
      {
        property: "og:description",
        content: "Tap where you are. Get three plays for the game.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GamePlanRoute,
});

type Option = {
  value: string;
  label: string;
  icon: LucideIcon;
  image?: string;
  alert?: boolean;
};

const places: Option[] = [
  { value: "at the stadium or arena", label: "Stadium", icon: Trophy, image: stayInSeatsImg },
  { value: "at a sports bar", label: "Sports bar", icon: Tv, image: sportsBarImg.url },
  { value: "at a watch party", label: "Watch party", icon: UsersRound, image: supportImg },
  { value: "watching at home", label: "At home", icon: Home, image: watchingAtHomeImg.url },
  { value: "at a restaurant", label: "Restaurant", icon: Utensils, image: restaurantImg.url },
  { value: "tailgating outside", label: "Tailgate", icon: Tv, image: outsideImg },
];

const crews: Option[] = [
  { value: "by myself", label: "Solo", icon: User },
  { value: "with friends", label: "Friends", icon: Users },
  { value: "with family", label: "Family", icon: Heart },
  { value: "with work people", label: "Work people", icon: Briefcase },
];

const nears: Option[] = [
  { value: "everyone around me is drinking", label: "Everyone is", icon: Users },
  { value: "a few people are drinking", label: "A few are", icon: Users },
  { value: "nobody is really drinking", label: "Nobody", icon: Check },
  {
    value: "I already started drinking",
    label: "I already started",
    icon: LifeBuoy,
    alert: true,
  },
];

const times = [15, 30, 60] as const;

type Answers = {
  place: string | null;
  crew: string | null;
  near: string | null;
  minutes: number | null;
};

const empty: Answers = { place: null, crew: null, near: null, minutes: null };

/** Always-ready plays so the screen is never empty while the AI works. */
const fallbackPlays = [
  {
    id: "gp-order",
    title: "Order your signature drink",
    why: "Hands full, nobody asks twice.",
    steps: [
      "Ask for soda water, lime, extra ice.",
      "Take it in a short glass.",
      "Keep it topped up all game.",
    ],
    minutes: 15,
    image: sparklingCitrusImg,
  },
  {
    id: "gp-lap",
    title: "Take a halftime lap",
    why: "Moves you away from the taps.",
    steps: [
      "Stand up at the break.",
      "Walk the concourse or the block.",
      "Come back with something cold.",
    ],
    minutes: 15,
    image: halftimeLapImg.url,
  },
  {
    id: "gp-text",
    title: "Text your person a score",
    why: "One person knows where you are.",
    steps: [
      "Send the score to your safe person.",
      "Tell them your ride plan.",
      "Send another at the fourth.",
    ],
    minutes: 15,
    image: supportImg,
  },
  {
    id: "gp-hot-takes",
    title: "Start a hot take battle",
    why: "Loud, fast, keeps your mouth busy.",
    steps: [
      "Gather the group at the break.",
      "Everyone calls the wildest finish.",
      "Crown a winner at the whistle.",
    ],
    minutes: 30,
    image: bowlingImg,
  },
];

const playImages = {
  gameday: stayInSeatsImg,
  stadiumFoodRun: stadiumFoodRunImg.url,
  hostMocktails: hostMocktailsImg.url,
  mocktails: CALM_CARD,
  mintLime: mintLimeSodaImg,
  calm: CALM_CARD,
  cooler: coolerImg.url,
  support: supportImg,
  outside: outsideImg,
  bowling: bowlingImg,
  activities: activitiesImg,
} as const;

/** Built-in plays for a place and time; never longer than the chosen minutes. */
function fallbackPlaysFor(place: string | null, minutes: number) {
  const group = playGroupFor(place);
  const lib = GP_LIBRARY_PLAYS.filter((p) => !group || p.group === group).map((p) => ({
    id: p.id,
    title: p.title,
    why: p.firstStep,
    steps: [] as string[],
    minutes: p.minutes,
    image: playImages[p.image],
  }));
  const all = [...fallbackPlays, ...lib].filter((p) => !isRetired(p.id));
  const fit = all.filter((p) => p.minutes <= minutes);
  return fit.length ? fit : all;
}

function GamePlanRoute() {
  return (
    <PlusRoute feature="gameday">
      <GamePlan />
    </PlusRoute>
  );
}

function GamePlan() {
  const navigate = useNavigate();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Answers>(empty);
  const [step, setStep] = useState(0);
  const [safety, setSafety] = useState(false);
  const [batch, setBatch] = useState(0);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  const done = step >= 4;
  const askAi = useServerFn(generateAdventures);
  const { aiKey } = useAiConsent();
  const minutes = answers.minutes ?? profile.minutes;

  const ai = useQuery({
    enabled: ready && done,
    queryKey: ["game-plan", aiKey, batch, answers.place, answers.crew, answers.near, minutes],
    staleTime: aiStaleTime(30 * 60 * 1000),
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () =>
          askAi({
            data: buildAdventuresRequest(profile, {
              minutes,
              social: answers.crew === "by myself" ? "alone" : "with people",
              spiritual: false,
              cat: "gameday",
              place: answers.place,
              alcoholNear: answers.near,
              supportTone: "keep me distracted",
            }),
            signal,
          }),
        { adventures: [], error: AI_OFF },
      ),
  });

  const plays = useMemo(() => {
    const fromAi = filterRepeats(ai.data?.adventures ?? [], profile.rejected).map((a) => ({
      id: a.id,
      title: plainTitle(a.title),
      why: plainLine(a.why),
      steps: a.steps.slice(0, 3),
      minutes: a.minutes || minutes,
      // Real keyword match or the calm teal card; never title length or random.
      image: photoFor(a.title, a.why, undefined),
    }));
    const list = fromAi.length ? fromAi : fallbackPlaysFor(answers.place, minutes);
    const start = (batch * 3) % list.length;
    return dedupePhotos([0, 1, 2].map((n) => list[(start + n) % list.length]!));
  }, [ai.data, batch, minutes, profile.rejected, answers.place]);

  const goBack = () => {
    if (safety) return setSafety(false);
    if (step > 0) return setStep((s) => s - 1);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
      return;
    }
    navigate({ to: "/gameday" });
  };

  const answer = (patch: Partial<Answers>, alert?: boolean) => {
    const next = { ...answers, ...patch };
    setAnswers(next);
    if (next.minutes) {
      const p = { ...loadProfile(), minutes: next.minutes };
      setProfile(p);
      saveProfile(p);
    }
    if (alert) setSafety(true);
    setStep((s) => s + 1);
  };

  return (
    <Screen>
      <AiChoiceHost />
      <div className="flex items-center gap-2.5 px-5 pt-4">
        <button
          type="button"
          onClick={goBack}
          aria-label="Back"
          className="flex size-10 items-center justify-center rounded-full bg-surface"
        >
          <ArrowLeft className="size-5" />
        </button>
        <AppLogo />
        <div className="flex flex-1 items-center justify-end gap-1.5">
          {[0, 1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Step ${n + 1}`}
              disabled={n > step}
              onClick={() => setStep(n)}
              className={
                n === step
                  ? "h-2 w-7 rounded-full bg-destructive transition-all"
                  : n < step
                    ? "size-2 rounded-full bg-destructive/60"
                    : "size-2 rounded-full bg-surface-2"
              }
            />
          ))}
        </div>
      </div>

      {safety ? (
        <div className="mt-6 px-5">
          <h1 className="text-2xl leading-tight font-semibold">
            Let's get a person with you first.
          </h1>
          <div className="mt-5 grid gap-2.5">
            <a
              href="tel:988"
              className="flex items-center gap-3 rounded-2xl bg-destructive/15 p-4 text-sm font-semibold text-destructive"
            >
              <Phone className="size-5" /> Call 988 now
            </a>
            <Link
              to="/support"
              className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
            >
              <LifeBuoy className="size-5 text-primary" /> My safe person
            </Link>
            <Link
              to="/leave"
              className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
            >
              <Car className="size-5 text-accent" /> Safe ride or exit
            </Link>
            <ActionButton icon={Sparkles} onClick={() => setSafety(false)}>
              BACK TO MY HOUR
            </ActionButton>
          </div>
        </div>
      ) : done ? (
        <div className="mt-5 px-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-destructive uppercase">
            Three plays
          </p>
          <h1 className="mt-1 text-2xl leading-tight font-semibold">
            Pick one for the next {minutes} min.
          </h1>

          <div className="mt-4 grid gap-3">
            {plays.map((p) => {
              const isOpen = open === p.id;
              return (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-3xl bg-surface shadow-soft"
                >
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : p.id)}
                    className="relative block w-full text-left"
                  >
                    <Pic src={p.image} className="h-40 w-full object-cover" />
                    <div className="absolute inset-0 scrim" />
                    <span className="absolute top-3 right-3 rounded-full bg-background/70 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                      {p.minutes} min
                    </span>
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                      <span>
                        <span className="block text-lg leading-tight font-semibold">
                          {p.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {p.why}
                        </span>
                      </span>
                      <ChevronRight
                        className={
                          isOpen
                            ? "size-5 shrink-0 rotate-90 text-primary transition-transform"
                            : "size-5 shrink-0 text-primary transition-transform"
                        }
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-4 pt-3 pb-4">
                      <ol className="grid gap-2">
                        {p.steps.map((s, n) => (
                          <li key={s} className="flex gap-2.5 text-sm">
                            <span className="text-destructive">{n + 1}.</span>
                            <span>{s}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-3 flex justify-end">
                        <SpeakButton
                          text={[p.title, p.why, ...p.steps].join(". ")}
                        />
                      </div>
                      <div className="pt-3">
                        <ActionButton
                          icon={Check}
                          onClick={() => {
                            markLiked(p.id);
                            navigate({
                              to: "/hour",
                              search: { m: minutes, a: p.title },
                            });
                          }}
                        >
                          DO THIS ONE
                        </ActionButton>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {ai.isFetching && (
            <LoadingMessage />
          )}

          <div className="mt-4 grid gap-2.5">
            <ActionButton
              tone="quiet"
              icon={RefreshCw}
              onClick={() => {
                plays.forEach((p) => markRejected(p.id));
                setProfile(loadProfile());
                setOpen(null);
                setBatch((b) => b + 1);
              }}
            >
              THREE DIFFERENT PLAYS
            </ActionButton>
            <Link
              to="/leave"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-destructive/40 bg-destructive/10 px-5 py-3.5 text-sm font-semibold text-destructive"
            >
              <Car className="size-4.5" /> I need to leave safely
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 px-5 pb-4">
          {step === 0 && (
            <>
              <h1 className="text-2xl leading-tight font-semibold">Where are you?</h1>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {places.map((o) => {
                  const Icon = o.icon;
                  return (
                    <button
                      key={o.value}
                      type="button"
                      onClick={() => answer({ place: o.value })}
                      className="relative block aspect-square overflow-hidden rounded-2xl shadow-soft transition-transform duration-200 active:scale-[0.99]"
                    >
                      <Pic src={o.image} className="absolute inset-0 size-full object-cover" />
                      <span className="absolute inset-0 scrim" />
                      <span className="absolute top-3 left-3 flex size-11 items-center justify-center rounded-full bg-background/55 backdrop-blur-sm">
                        <Icon className="size-5 text-primary" />
                      </span>

                      <span className="absolute inset-x-0 bottom-0 p-3 text-left text-[15px] font-semibold">
                        {o.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {step === 1 && (
            <Question
              title="Who's with you?"
              options={crews}
              onPick={(o) => answer({ crew: o.value }, o.alert)}
            />
          )}

          {step === 2 && (
            <Question
              title="Drinking around you?"
              options={nears}
              onPick={(o) => answer({ near: o.value }, o.alert)}
            />
          )}

          {step === 3 && (
            <>
              <h1 className="text-2xl leading-tight font-semibold">
                How long do you need?
              </h1>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {times.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => answer({ minutes: t })}
                    className="rounded-2xl bg-surface py-6 text-center transition-transform duration-200 active:scale-[0.99]"
                  >
                    <span className="block text-xl font-semibold">{t}</span>
                    <span className="text-[11px] text-muted-foreground">min</span>
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="mt-6 ml-auto block min-h-11 rounded-full bg-surface-2 px-5 text-sm font-semibold text-muted-foreground"
          >
            Skip
          </button>
        </div>
      )}
    </Screen>
  );
}

function Question({
  title,
  options,
  onPick,
}: {
  title: string;
  options: Option[];
  onPick: (o: Option) => void;
}) {
  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold">{title}</h1>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {options.map((o) => {
          const Icon = o.icon;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => onPick(o)}
              className={
                o.alert
                  ? "flex flex-col items-start gap-3 rounded-2xl bg-destructive/15 p-4 text-left transition-transform duration-200 active:scale-[0.99]"
                  : "flex flex-col items-start gap-3 rounded-2xl bg-surface p-4 text-left transition-transform duration-200 active:scale-[0.99]"
              }
            >
              <Icon
                className={o.alert ? "size-6 text-destructive" : "size-6 text-primary"}
              />
              <span className="text-sm font-semibold">{o.label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
