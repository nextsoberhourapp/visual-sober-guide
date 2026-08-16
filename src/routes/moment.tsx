import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Car,
  Check,
  Clock,
  Flame,
  Home,
  Hotel,
  Users,
  Wine,
  Briefcase,
  MapPin,
  Sparkles,
  RefreshCw,
  Shuffle,
  Phone,
  LifeBuoy,
  Heart,
  Zap,
  MessageSquare,
  Church,
  Compass,
  Cloud,
  HelpCircle,
} from "lucide-react";
import { Screen, ActionButton, AppLogo, LoadingMessage, SpeakButton } from "@/components/visual";
import { SpiritualFlow } from "@/components/SpiritualFlow";
import { generateAdventures } from "@/lib/adventures.functions";
import {
  categoryImages,
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  rankedFor,
  saveProfile,
  timeOptions,
  type Profile,
} from "@/lib/profile";
import { plainTitle, plainLine } from "@/lib/plain-title";

export const Route = createFileRoute("/moment")({
  validateSearch: (search: Record<string, unknown>) => ({
    m: (timeOptions as readonly number[]).includes(Number(search["m"]))
      ? Number(search["m"])
      : undefined,
  }),
  head: () => ({
    meta: [
      { title: "This Moment — Start Your Sober Adventure" },
      {
        name: "description",
        content:
          "Answer a few quick taps about right now and get a real-time sober adventure built for the moment you're in.",
      },
      { property: "og:title", content: "This Moment" },
      {
        property: "og:description",
        content: "Tap what's true right now. Get an adventure, not a lecture.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Moment,
});

type Option = {
  value: string;
  label: string;
  icon: typeof Home;
  alert?: boolean;
};

const places: Option[] = [
  { value: "home alone", label: "Home alone", icon: Home },
  { value: "with friends who are drinking", label: "Friends drinking", icon: Users },
  { value: "a restaurant or bar", label: "Restaurant or bar", icon: Wine },
  { value: "at work", label: "At work", icon: Briefcase },
  { value: "a hotel or traveling", label: "Hotel or traveling", icon: Hotel },
  { value: "in my car", label: "In my car", icon: Car },
  { value: "somewhere else", label: "Somewhere else", icon: MapPin },
];

const urges: Option[] = [
  { value: "mild", label: "Mild", icon: Cloud },
  { value: "strong", label: "Strong", icon: Flame },
  { value: "very strong", label: "Very strong", icon: Zap },
  { value: "out of control", label: "Out of control", icon: LifeBuoy, alert: true },
];

const nears: Option[] = [
  { value: "yes, it is right here", label: "Yes", icon: Wine },
  { value: "no", label: "No", icon: Check },
  { value: "someone is offering it to me", label: "Someone's offering", icon: Users },
  { value: "I already started drinking", label: "Already started", icon: LifeBuoy, alert: true },
];

const triggers: Option[] = [
  { value: "Stress", label: "Stress", icon: Zap },
  { value: "Loneliness", label: "Loneliness", icon: Heart },
  { value: "Boredom", label: "Boredom", icon: Clock },
  { value: "Anger", label: "Anger", icon: Flame },
  { value: "Relationship problems", label: "Relationship", icon: Users },
  { value: "Celebration", label: "Celebration", icon: Sparkles },
  { value: "Social pressure", label: "Social pressure", icon: MessageSquare },
  { value: "Not sure", label: "Not sure", icon: HelpCircle },
];

const tones: Option[] = [
  { value: "gentle", label: "Gentle", icon: Heart },
  { value: "straight talk", label: "Straight talk", icon: MessageSquare },
  { value: "spiritual", label: "Spiritual", icon: Church },
  { value: "keep me distracted", label: "Keep me distracted", icon: Compass },
];

type Answers = {
  minutes: number | null;
  place: string | null;
  urge: string | null;
  near: string | null;
  trigger: string | null;
  tone: string | null;
};

const empty: Answers = {
  minutes: null,
  place: null,
  urge: null,
  near: null,
  trigger: null,
  tone: null,
};

function Moment() {
  const { m } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [answers, setAnswers] = useState<Answers>({ ...empty, minutes: m ?? null });
  const [step, setStep] = useState(m ? 1 : 0);
  const [safety, setSafety] = useState(false);
  const [batch, setBatch] = useState(0);
  const [i, setI] = useState(0);

  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  const done = step >= 6;
  const askAi = useServerFn(generateAdventures);

  const ai = useQuery({
    enabled: ready && done,
    queryKey: [
      "moment",
      batch,
      answers.minutes,
      answers.place,
      answers.urge,
      answers.near,
      answers.trigger,
      answers.tone,
    ],
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: () =>
      askAi({
        data: {
          mood: profile.mood,
          energy: profile.energy,
          body: profile.body,
          minutes: answers.minutes ?? profile.minutes,
          budget: profile.budget,
          social: answers.place === "home alone" ? "alone" : profile.social,
          mobility: profile.mobility,
          spiritual: answers.tone === "spiritual" ? true : profile.spiritual,
          triggers: answers.trigger
            ? [answers.trigger, ...profile.triggers]
            : profile.triggers,
          interests: profile.interests,
          liked: profile.liked.slice(-8),
          rejected: profile.rejected.slice(-12),
          cat: null,
          place: answers.place,
          urge: answers.urge,
          alcoholNear: answers.near,
          supportTone: answers.tone,
        },
      }),
  });

  const fallback = useMemo(() => rankedFor(profile), [profile]);

  const cards = useMemo(() => {
    const fromAi = (ai.data?.adventures ?? []).map((a) => ({
      id: a.title,
      title: plainTitle(a.title),
      why: plainLine(a.why),
      firstStep: a.firstStep,
      image: categoryImages[a.cat] ?? categoryImages.outside,
    }));
    const fromList = fallback.map((s) => ({
      id: s.id,
      title: s.title,
      why: s.caption,
      firstStep: undefined as string | undefined,
      image: s.image,
    }));
    return fromAi.length ? [...fromAi, ...fromList] : fromList;
  }, [ai.data, fallback]);

  const current = cards.length ? cards[i % cards.length]! : undefined;
  const minutes = answers.minutes ?? profile.minutes;

  const goBack = () => {
    if (safety) {
      setSafety(false);
      return;
    }
    if (step > 0) {
      setStep((s) => s - 1);
      return;
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
      return;
    }
    navigate({ to: "/" });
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

  const progress = Math.min(1, step / 6);

  return (
    <Screen>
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

        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full bg-destructive transition-all duration-300"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
      </div>

      {safety ? (
        <div className="mt-6 px-5">
          <h1 className="text-2xl leading-tight font-semibold">
            Let's get a person with you first.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            One tap. Then we keep going.
          </p>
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
              KEEP GOING
            </ActionButton>
          </div>
        </div>
      ) : done && answers.tone === "spiritual" ? (
        <div className="mt-5">
          <SpiritualFlow
            minutes={minutes}
            onContinue={(mins) => navigate({ to: "/hour", search: { m: mins } })}
          />
        </div>
      ) : done ? (
        <div className="mt-4">
          {current ? (
            <>
              <section className="relative mx-5 overflow-hidden rounded-3xl">
                <img
                  src={current.image}
                  alt=""
                  loading="lazy" decoding="async"
                  className="h-64 w-full object-cover"
                />
                <div className="absolute inset-0 scrim-warm" />
                {ai.isFetching && (
                  <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
                    <Sparkles className="size-3.5 text-primary" />
                    Building your adventure
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                    Your {minutes} min adventure
                  </p>
                  <h1 className="mt-1 text-2xl leading-tight font-semibold">
                    {current.title}
                  </h1>
                  <p className="mt-1 text-xs text-muted-foreground">{current.why}</p>
                </div>
              </section>

              {current.firstStep && (
                <p className="mx-5 mt-3 rounded-2xl bg-surface p-4 text-sm">
                  <span className="text-xs font-semibold tracking-wide text-primary">
                    FIRST MOVE
                  </span>
                  <br />
                  {current.firstStep}
                </p>
              )}

              <div className="mt-3 flex justify-end px-5">
                <SpeakButton
                  text={[current.title, current.why, current.firstStep]
                    .filter(Boolean)
                    .join(". ")}
                />
              </div>

              <div className="mt-4 grid gap-2.5 px-5">
                <ActionButton
                  icon={Check}
                  onClick={() => {
                    markLiked(current.id);
                    navigate({ to: "/hour", search: { m: minutes } });
                  }}
                >
                  START THIS
                </ActionButton>
                <div className="grid grid-cols-2 gap-2.5">
                  <ActionButton
                    tone="quiet"
                    icon={RefreshCw}
                    onClick={() => setI((n) => n + 1)}
                  >
                    SHOW ME ANOTHER
                  </ActionButton>
                  <ActionButton
                    tone="warm"
                    icon={Shuffle}
                    onClick={() => {
                      markRejected(current.id);
                      setProfile(loadProfile());
                      setI(0);
                      setBatch((b) => b + 1);
                    }}
                  >
                    SOMETHING DIFFERENT
                  </ActionButton>
                </div>
              </div>
            </>
          ) : ai.isLoading ? (
            <LoadingMessage />
          ) : (
            <p className="px-5 text-sm text-muted-foreground">
              Finding something for right now…
            </p>
          )}
        </div>
      ) : (
        <div className="mt-6 px-5 pb-4">
          {step === 0 && (
            <>
              <h1 className="text-2xl leading-tight font-semibold">
                How much time do you need?
              </h1>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {timeOptions.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => answer({ minutes: t })}
                    className="rounded-2xl bg-surface py-5 text-center transition-transform duration-200 active:scale-[0.99]"
                  >
                    <span className="block text-xl font-semibold">{t}</span>
                    <span className="text-[11px] text-muted-foreground">min</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => answer({ minutes: 15 })}
                  className="col-span-3 rounded-2xl bg-surface-2 py-4 text-sm font-semibold"
                >
                  I'm not sure
                </button>
              </div>
            </>
          )}

          {step === 1 && (
            <Question
              title="Where are you right now?"
              options={places}
              onPick={(o) => answer({ place: o.value }, o.alert)}
            />
          )}
          {step === 2 && (
            <Question
              title="How strong is the urge?"
              options={urges}
              onPick={(o) => answer({ urge: o.value }, o.alert)}
            />
          )}
          {step === 3 && (
            <Question
              title="Is alcohol near you?"
              options={nears}
              onPick={(o) => answer({ near: o.value }, o.alert)}
            />
          )}
          {step === 4 && (
            <Question
              title="What triggered it?"
              options={triggers}
              onPick={(o) => answer({ trigger: o.value }, o.alert)}
            />
          )}
          {step === 5 && (
            <Question
              title="How do you want us to help?"
              options={tones}
              onPick={(o) => answer({ tone: o.value }, o.alert)}
            />
          )}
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
