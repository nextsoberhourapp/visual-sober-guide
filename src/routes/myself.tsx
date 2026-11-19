import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Briefcase,
  Cloud,
  Coffee,
  DoorOpen,
  Flame,
  Gavel,
  Heart,
  HeartPulse,
  HelpCircle,
  Home,
  MessageSquare,
  Moon,
  PartyPopper,
  Phone,
  Shield,
  Sparkles,
  Sunrise,
  Users,
  Wine,
  type LucideIcon,
} from "lucide-react";
import {
  Screen,
  AppLogo,
  ActionButton,
  DisclaimerButton,
  SpeakButton,
} from "@/components/visual";
import { cn } from "@/lib/utils";
import { meetingsState } from "@/lib/nav-state";
import { defaultProfile, loadProfile, saveProfile, type Category } from "@/lib/profile";

export const Route = createFileRoute("/myself")({
  head: () => ({
    meta: [
      { title: "I Can Handle This — 60 Seconds, No Lecture" },
      {
        name: "description",
        content:
          "A fast, private 60-second check for anyone who'd rather handle it alone. No labels, no lecture — just protect the next hour.",
      },
      { property: "og:title", content: "I Can Handle This" },
      {
        property: "og:description",
        content: "Maybe you can. Let's find out — 60 seconds, no labels.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Myself,
});

type Opt = { value: string; label: string; icon: LucideIcon; cat?: Category };

const feelings: Opt[] = [
  { value: "Anger", label: "Pissed off", icon: Flame, cat: "move" },
  { value: "Stress", label: "Stressed", icon: Cloud, cat: "quiet" },
  { value: "Loneliness", label: "Lonely", icon: Heart, cat: "social" },
  { value: "Craving", label: "Want a drink", icon: Wine, cat: "drink" },
  { value: "Boredom", label: "Bored", icon: Coffee, cat: "creative" },
  { value: "Celebration", label: "Celebrating", icon: PartyPopper, cat: "social" },
  { value: "Not sure", label: "I don't know", icon: HelpCircle, cat: "outside" },
];

const stakes: Opt[] = [
  { value: "Relationships", label: "Relationships", icon: Heart },
  { value: "Money", label: "Money", icon: Banknote },
  { value: "Work", label: "Work", icon: Briefcase },
  { value: "Court or legal", label: "Court / legal", icon: Gavel },
  { value: "My peace", label: "My peace", icon: Moon },
  { value: "My health", label: "My health", icon: HeartPulse },
  { value: "Tomorrow", label: "Tomorrow", icon: Sunrise },
  { value: "Nothing", label: "Nothing", icon: Shield },
];

function Tile({
  opt,
  active,
  onClick,
}: {
  opt: Opt;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = opt.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex min-h-[6.5rem] flex-col items-center justify-center gap-2 rounded-2xl p-3 text-center transition-transform duration-200 active:scale-[0.99]",
        active ? "bg-primary/15 ring-2 ring-primary" : "bg-surface",
      )}
    >
      <span
        className={cn(
          "flex size-11 items-center justify-center rounded-full",
          active ? "grad-calm text-primary-foreground" : "bg-surface-2 text-foreground",
        )}
      >
        <Icon className="size-5" />
      </span>
      <span className="text-[13px] leading-tight font-semibold">{opt.label}</span>
    </button>
  );
}

const TOTAL = 4;

function Myself() {
  const router = useRouter();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [feeling, setFeeling] = useState<Opt | null>(null);
  const [picked, setPicked] = useState<string[]>([]);

  const back = () => {
    if (step === 0) {
      if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
      else navigate({ to: "/" });
      return;
    }
    setStep((s) => s - 1);
  };

  const persist = (f: Opt | null, s: string[]) => {
    const p = loadProfile() ?? defaultProfile;
    const extra = [f?.value, ...s].filter(
      (v): v is string => Boolean(v) && v !== "Nothing" && v !== "Not sure",
    );
    saveProfile({
      ...p,
      triggers: Array.from(new Set([...p.triggers, ...extra])).slice(0, 8),
    });
  };

  const choose = (opt: Opt) => {
    setFeeling(opt);
    persist(opt, picked);
    setStep(2);
  };

  const toggle = (v: string) =>
    setPicked((cur) =>
      v === "Nothing"
        ? cur.includes("Nothing")
          ? []
          : ["Nothing"]
        : cur.includes(v)
          ? cur.filter((x) => x !== v)
          : [...cur.filter((x) => x !== "Nothing"), v],
    );

  const cat = feeling?.cat ?? "outside";

  return (
    <Screen>
      <header className="sticky top-0 z-30 flex items-center gap-2.5 bg-background/85 px-5 py-4 backdrop-blur-md">
        <button
          type="button"
          onClick={back}
          aria-label="Go back"
          className="flex size-10 items-center justify-center rounded-full bg-surface-2 text-foreground"
        >
          <ArrowLeft className="size-5" />
        </button>
        <AppLogo />
        <span className="text-sm font-semibold text-muted-foreground">
          I can handle this
        </span>
      </header>

      <div className="px-5 pb-3">
        <DisclaimerButton />
      </div>

      <div className="px-5">
        <div className="flex items-center gap-2.5">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${((step + 1) / (TOTAL + 1)) * 100}%` }}
            />
          </div>
          <span
            className="shrink-0 text-[11px] font-semibold tracking-wide text-muted-foreground tabular-nums"
            aria-live="polite"
          >
            {step + 1} of {TOTAL + 1}
          </span>
        </div>
        <p className="pt-1.5 text-[11px] text-muted-foreground">
          {step < TOTAL
            ? `${TOTAL - step} ${TOTAL - step === 1 ? "step" : "steps"} left`
            : "Last step"}
        </p>
      </div>


      {step === 0 ? (
        <section className="px-5 pt-10">
          <h1 className="text-[2rem] leading-[1.1] font-semibold">
            I can handle this.
          </h1>
          <p className="mt-4 text-lg font-medium text-foreground">
            Maybe you can. Let's find out.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            No labels. No lecture. Just be real for 60 seconds.
          </p>
          <div className="pt-4">
            <SpeakButton text="I can handle this. Maybe you can. Let's find out. No labels. No lecture. Just be real for 60 seconds." />
          </div>
          <div className="pt-8">
            <ActionButton onClick={() => setStep(1)} icon={Sparkles}>
              LET'S GO
            </ActionButton>
          </div>
        </section>
      ) : null}

      {step === 1 ? (
        <section className="px-5 pt-8">
          <h1 className="text-2xl leading-tight font-semibold">
            What's really going on?
          </h1>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {feelings.map((o) => (
              <Tile
                key={o.value}
                opt={o}
                active={feeling?.value === o.value}
                onClick={() => choose(o)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="px-5 pt-8">
          <h1 className="text-2xl leading-tight font-semibold">
            If you drink right now, what could it mess with?
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Pick as many as you want.</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {stakes.map((o) => (
              <Tile
                key={o.value}
                opt={o}
                active={picked.includes(o.value)}
                onClick={() => toggle(o.value)}
              />
            ))}
          </div>
          <div className="pt-6">
            <ActionButton
              onClick={() => {
                persist(feeling, picked);
                setStep(3);
              }}
            >
              CONTINUE
            </ActionButton>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="px-5 pt-10">
          <p className="text-xl leading-snug font-semibold">
            Being in control doesn't mean doing everything alone.
          </p>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Real control is being able to pause before you make the decision.
          </p>
          <div className="pt-4">
            <SpeakButton text="Being in control doesn't mean doing everything alone. Real control is being able to pause before you make the decision." />
          </div>
          <div className="pt-8">
            <ActionButton onClick={() => setStep(4)} icon={Shield}>
              PROTECT MY NEXT HOUR
            </ActionButton>
          </div>
        </section>
      ) : null}

      {step === 4 ? (
        <section className="px-5 pt-8">
          <h1 className="text-2xl leading-tight font-semibold">Your call.</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You don't have to admit anything. You only have to protect this hour.
          </p>
          <div className="mt-5 grid gap-2.5">
            <Row to="/pick" search={{ k: cat }} icon={Sparkles} label="Give me something to do" />
            <Row to="/support" icon={Phone} label="Text / call someone" />
            <Row
              to="/support"
              state={meetingsState()}
              icon={Users}
              label="Find a meeting"
            />
            <Row to="/leave" icon={DoorOpen} label="Get me out of here" />
            <Row
              to="/win"
              search={{ m: 15 }}
              icon={PartyPopper}
              label="I got through it — celebrate"
            />
            <Row to="/" icon={Home} label="I'm good for now" quiet />
          </div>
          <div className="px-1 pt-6">
            <Link
              to="/companion"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground"
            >
              <MessageSquare className="size-3.5" /> Just talk it out
            </Link>
          </div>
        </section>
      ) : null}
    </Screen>
  );
}

function Row({
  to,
  search,
  state,
  icon: Icon,
  label,
  quiet,
}: {
  to: string;
  search?: Record<string, unknown>;
  /** Router history state: kept out of the web address. */
  state?: never;
  icon: LucideIcon;
  label: string;
  quiet?: boolean;
}) {
  return (
    <Link
      to={to as never}
      search={search as never}
      {...(state !== undefined ? { state } : {})}
      className={cn(
        "flex min-h-14 items-center gap-3 rounded-2xl px-4 py-3.5 transition-transform duration-200 active:scale-[0.99]",
        quiet ? "bg-surface-2" : "bg-surface",
      )}
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background/60">
        <Icon className="size-5 text-primary" />
      </span>
      <span className="text-base font-semibold">{label}</span>

    </Link>
  );
}
