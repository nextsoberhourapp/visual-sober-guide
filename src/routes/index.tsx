import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpButton } from "@/components/HelpButton";
import {
  DoorOpen,
  Trophy,
  Clock,
  Sparkles,
  Church,
  CupSoda,
  CloudLightning,
  Map,
  Car,
  Phone,
  MessageSquare,
  BookOpen,
  User,
  Heart,
  PawPrint,
  Crown,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { usePlusAccess, type AccessState } from "@/lib/access";
import hero from "@/assets/home/hero-home.jpg";
import leave from "@/assets/home/leave-home.jpg";
import myselfHome from "@/assets/home/myself-home.jpg";
import gameday from "@/assets/gameday/stay-in-the-seats.jpg";
import faith from "@/assets/home/faith-home.jpg";
import mocktails from "@/assets/drinks/berry-basil-fizz.jpg";
import activities from "@/assets/home/activities-home.jpg";
import triggers from "@/assets/home/triggers-home.jpg";
import progress from "@/assets/home/progress-home.jpg";
import story from "@/assets/home/story-home.jpg";
import companionImg from "@/assets/companion.jpg";
import blueprintImg from "@/assets/blueprint.jpg";

import myselfImg from "@/assets/myself.jpg";
import dating from "@/assets/dating.jpg";
import flexImg from "@/assets/flex.jpg";
import animalsImg from "@/assets/animals.jpg";
import activitiesTile from "@/assets/activities.jpg";
import { CALM_CARD } from "@/lib/calm-card";

const nearbyImg = CALM_CARD;
import {
  AppLogo,
  DisclaimerButton,
  MedicalDisclaimer,
  PhotoCard,
  ListCard,
  Pic,
  Screen,
  SectionTitle,
} from "@/components/visual";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Next Sober Hour — Make the Next Hour Worth It" },
      {
        name: "description",
        content:
          "Don't figure out forever. Find something good to do right now and make the next hour worth staying sober for.",
      },
      { property: "og:title", content: "Next Sober Hour — Make the Next Hour Worth It" },
      {
        property: "og:description",
        content: "Tap a picture. Start your hour. Find something good.",
      },
    ],
    links: [{ rel: "preload", as: "image", href: hero }],
  }),

  component: Index,
});

const minutes = [15, 30, 60] as const;

/** Home Plus label: never "Go Plus" until the shared check has settled after mount. */
export function homePlusLabel(access: AccessState, mounted: boolean): string {
  if (access.level === "plus") return "My Plus";
  if (!mounted || access.checking) return "Sober Hour Plus: see what's included";
  return "Go Plus: see what's included";
}

function ExploreTile({
  to,
  image,
  label,
  icon,
}: {
  to: string;
  image: string;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      preload="intent"
      to={to as never}
      className="flex flex-col overflow-hidden rounded-2xl bg-surface transition-transform duration-200 active:scale-[0.99]"
    >
      <Pic src={image} icon={icon} className="photo-lift aspect-[4/3] w-full object-cover" />
      <span className="flex min-h-11 items-center justify-center px-1.5 py-1.5 text-center text-sm leading-tight font-semibold break-words">
        {label}
      </span>
    </Link>
  );
}

function Index() {
  const access = usePlusAccess();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const plusLabel = homePlusLabel(access, mounted);
  return (
    <Screen>
      <header className="flex items-center gap-2.5 px-5 pt-4">
        <AppLogo />
        <span className="text-base font-semibold">Next Sober Hour</span>
        <HelpButton />
      </header>

      {/* Zone 1 — Right now */}

      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-4 pb-1">
        <a
          href="https://m.uber.com/ul/"
          target="_blank"
          rel="noreferrer"
          className="flex shrink-0 items-center gap-1.5 min-h-12 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold"
        >
          <Car className="size-4 text-muted-foreground" /> Uber
        </a>
        <a
          href="https://ride.lyft.com/"
          target="_blank"
          rel="noreferrer"
          className="flex shrink-0 items-center gap-1.5 min-h-12 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold"
        >
          <Car className="size-4 text-muted-foreground" /> Lyft
        </a>
        <Link
          to="/support"
          className="flex shrink-0 items-center gap-1.5 min-h-12 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold"
        >
          <Phone className="size-4 text-muted-foreground" /> Safe person
        </Link>
        <a
          href="tel:988"
          className="flex shrink-0 items-center gap-1.5 min-h-12 rounded-full bg-destructive/15 px-4 py-2.5 text-sm font-semibold text-destructive"
        >
          <span className="size-2 rounded-full bg-destructive" /> 988
        </a>
        <DisclaimerButton className="shrink-0" />
      </div>


      <section className="relative mx-4 mt-3 h-[46svh] max-h-[26rem] min-h-64 overflow-hidden rounded-3xl ring-2 ring-destructive/40 ring-offset-2 ring-offset-background">
        <img
          src={hero}
          alt="Adult pausing to think during a moment of temptation"
          width={1024}
          height={768}
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover"
        />

        <div className="absolute inset-0 scrim-warm" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Right now
          </p>
          <h1 className="mt-1.5 text-[1.75rem] leading-[1.15] font-semibold">
            I NEED HELP NOW.
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Feeling tempted or overwhelmed? Choose 15, 30, or 60 minutes and
            find your next positive step.
          </p>
          <div className="mt-4 flex gap-2">
            {minutes.map((m) => (
              <Link
                key={m}
                to="/moment" preload="intent"
                search={{ m }}
                className={
                  m === 15
                    ? "flex-1 rounded-2xl bg-destructive min-h-14 py-3 text-center text-destructive-foreground shadow-lg shadow-destructive/20 transition-transform duration-200 active:scale-[0.99]"
                    : "flex-1 rounded-2xl bg-background/60 min-h-14 py-3 text-center text-foreground backdrop-blur-md transition-transform duration-200 active:scale-[0.99]"
                }
              >
                <span className="block text-xl font-semibold">{m}</span>
                <span
                  className={
                    m === 15
                      ? "text-xs text-destructive-foreground/80"
                      : "text-xs text-muted-foreground"
                  }
                >
                  min
                </span>

              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* I can handle this — always visible */}
      <div className="grid gap-2.5 px-4 pt-3">
        <ListCard to="/myself" image={myselfHome} title="I can handle this" />
      </div>

      {/* Zone 2 — In the moment */}
      <SectionTitle>In the moment</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 px-4">
        <PhotoCard
          to="/blueprint"
          image={blueprintImg}
          title="Before I go in"
          icon={BookOpen}
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/leave"
          image={leave}
          title="I need to leave"
          icon={DoorOpen}
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/triggers"
          image={triggers}
          title="Triggers"
          icon={CloudLightning}
          className="col-span-2 aspect-[16/9]"
          scrimClass="scrim-warm"
        />
      </div>

      {/* Zone 3 — Support */}
      <SectionTitle>Support</SectionTitle>
      <div className="grid gap-2.5 px-4">
        <PhotoCard
          to="/companion"
          image={companionImg}
          title="Talk me through this moment"
          caption="AI support — not medical care"
          icon={MessageSquare}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/pick"
          image={activities}
          title="Find me something to do"
          caption="A mini-adventure for the next hour"
          icon={Sparkles}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
        <ListCard to="/nearby" image={nearbyImg} title="Near me" icon={Map} />
      </div>

      {/* Zone 4 — Explore */}
      <SectionTitle>Explore</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5 px-4" data-explore-grid="">
        <ExploreTile to="/gameday" image={gameday} label="Game day" icon={Trophy} />
        <ExploreTile to="/faith" image={faith} label="Faith & quiet" icon={Church} />
        <ExploreTile to="/mocktails" image={mocktails} label="Drink ideas" icon={CupSoda} />
        <ExploreTile to="/confidence" image={dating} label="Dating & confidence" icon={Heart} />
        <ExploreTile to="/animals" image={animalsImg} label="Animal lovers" icon={PawPrint} />
        <ExploreTile to="/activities" image={activitiesTile} label="Activities" icon={Sparkles} />
      </div>

      {/* Go Plus bar — display only, reads the shared Plus check */}
      <div className="px-4 pt-6">
        <Link
          to="/plus"
          className="flex min-h-12 items-center gap-2.5 rounded-2xl bg-surface px-4 py-3"
        >
          <Crown className="size-4 shrink-0 text-primary" />
          <span className="text-sm font-semibold">{plusLabel}</span>
        </Link>
      </div>

      {/* Zone 5 — Me */}
      <SectionTitle>Me</SectionTitle>
      <div className="grid grid-cols-2 gap-2.5 px-4">
        <PhotoCard to="/progress" image={progress} title="My hours won" icon={Clock} scrimClass="scrim-warm" />
        <PhotoCard to="/profile" image={myselfImg} title="My profile" icon={User} scrimClass="scrim-warm" />
      </div>
      <div className="grid gap-2.5 px-4 pt-2.5">
        <ListCard to="/flex" image={flexImg} title="Sober flex" caption="Share my story" />
        <ListCard to="/stories" image={story} title="Real sober stories" caption="90 seconds each" />
      </div>

      {/* Footer — guide + disclaimer */}
      <div className="px-4 pt-8">
        <Link
          to="/guide"
          className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3.5"
        >
          <span className="text-sm font-medium text-muted-foreground">
            See what makes this different
          </span>
          <span className="text-xs text-muted-foreground">Guide</span>
        </Link>
      </div>

      <MedicalDisclaimer className="pt-3" />

      <div className="flex items-center justify-center gap-2 px-4 pt-4 text-xs text-muted-foreground">
        <Link to="/privacy">Privacy</Link>
        <span aria-hidden>·</span>
        <Link to="/terms">Terms</Link>
      </div>

    </Screen>
  );
}
