import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { parseMomentMinutes, syncMomentMinutes } from "@/lib/moment-minutes";
import {
  ArrowLeft,
  Car,
  Check,
  Clock,
  Flame,
  Home,
  Hotel,
  Users,
  Utensils,
  Hand,
  Briefcase,
  MapPin,
  Sparkles,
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
import {
  Screen,
  ActionButton,
  AppLogo,
  DisclaimerButton,
  LoadingMessage,
} from "@/components/visual";
import {
  defaultProfile,
  loadProfile,
  saveProfile,
  timeOptions,
  type Profile,
} from "@/lib/profile";

const MomentResult = lazy(() => import("@/components/MomentResult"));
const preloadResult = () => {
  void import("@/components/MomentResult");
};


export const Route = createFileRoute("/moment")({
  validateSearch: (search: Record<string, unknown>) => ({ m: parseMomentMinutes(search["m"]) }),
  head: () => ({
    meta: [
      { title: "This Moment — What Do You Want To Do Next?" },
      {
        name: "description",
        content:
          "A few quick taps about right now, then give this moment somewhere better to go.",
      },
      { property: "og:title", content: "This Moment" },
      {
        property: "og:description",
        content: "Give this moment somewhere better to go.",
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
  { value: "a restaurant or bar", label: "Restaurant or bar", icon: Utensils },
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
  { value: "yes, it is right here", label: "Yes", icon: Hand },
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

  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  // Once per mount, after load: copy a valid m into saved minutes only.
  const synced = useRef(false);
  useEffect(() => {
    if (!ready || m === undefined || synced.current) return;
    synced.current = true;
    const next = syncMomentMinutes(loadProfile(), m);
    if (next) {
      saveProfile(next);
      setProfile(next);
    }
  }, [ready, m]);

  const done = step >= 6;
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
    preloadResult();
    const next = { ...answers, ...patch };
    setAnswers(next);
    if (patch.minutes) {
      const p = { ...profile, minutes: patch.minutes };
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

      <div className="px-5 pt-3">
        <DisclaimerButton />
      </div>

      {safety ? (
        <div className="mt-6 px-5">
          <h1 className="text-2xl leading-tight font-semibold">
            Let's get a person with you first.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            One tap. Then back to your hour.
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
              BACK TO MY HOUR
            </ActionButton>
          </div>
        </div>
      ) : done && ready ? (
        <Suspense fallback={<LoadingMessage />}>
          <MomentResult answers={answers} profile={profile} minutes={minutes} onChangeTime={() => setStep(0)} />
        </Suspense>
      ) : done ? (
        <LoadingMessage />

      ) : (
        <div className="mt-6 px-5 pb-4">
          {step === 0 && (
            <>
              <h1 className="text-2xl leading-tight font-semibold">
                How much time do you need?
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Don't lose your power for one tempting hour.
              </p>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {timeOptions.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => answer({ minutes: t })}
                    className="min-h-20 rounded-2xl bg-surface py-5 text-center transition-transform duration-200 active:scale-[0.99]"
                  >
                    <span className="block text-xl font-semibold">{t}</span>
                    <span className="text-xs text-muted-foreground">min</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => answer({ minutes: 15 })}
                  className="col-span-3 min-h-11 rounded-2xl bg-surface-2 py-4 text-sm font-semibold"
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
