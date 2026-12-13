import { createFileRoute, Link } from "@tanstack/react-router";
import { HelpButton } from "@/components/HelpButton";
import { HomeFeaturedPair } from "@/components/HomeFeaturedPair";
import { HomePlusContext, useHomePlusDisplay, type HomePlusDisplay } from "@/lib/home-plus";
import {
  DoorOpen,
  Trophy,
  Sparkles,
  Church,
  CupSoda,
  CloudLightning,
  Map,
  Car,
  Phone,
  MessageSquare,
  BookOpen,
  PawPrint,
  Crown,
  type LucideIcon,
} from "lucide-react";
import hero from "@/assets/home/hero-home.jpg";
import leave from "@/assets/home/leave-home.jpg";
import myselfHome from "@/assets/home/myself-home.jpg";
import gameday from "@/assets/gameday/stay-in-the-seats.jpg";
import faith from "@/assets/home/faith-home.jpg";
import mocktails from "@/assets/drinks/berry-basil-fizz.jpg";
import activities from "@/assets/home/activities-home.jpg";
import triggers from "@/assets/home/triggers-home.jpg";
import companionImg from "@/assets/companion.jpg";
import blueprintImg from "@/assets/blueprint.jpg";

import animalsImg from "@/assets/animals.jpg";
import activitiesTile from "@/assets/activities.jpg";
import nearMeAsset from "@/assets/home/near-me.jpg.asset.json";

const nearbyImg = nearMeAsset.url;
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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "preload", as: "image", href: hero }],
  }),

  component: Index,
});

const minutes = [15, 30, 60] as const;

function ExploreTile({
  to,
  image,
  label,
  icon,
  plus,
}: {
  to: string;
  image: string;
  label: string;
  icon: LucideIcon;
  plus?: HomePlusDisplay;
}) {
  return (
    <Link
      preload="intent"
      to={to as never}
      className="relative flex flex-col overflow-hidden rounded-2xl bg-surface transition-transform duration-200 active:scale-[0.99]"
    >
      <Pic src={image} icon={icon} className="photo-lift aspect-[4/3] w-full object-cover" />
      <span className="flex min-h-11 items-center justify-center px-1.5 py-1.5 text-center text-sm leading-tight font-semibold break-words">
        {label}
      </span>
      {plus ? (
        <>
          {plus === "free" ? (
            <span className="absolute top-1.5 left-1.5 rounded-full bg-background/90 px-1.5 py-0.5 text-[0.65rem] font-bold tracking-wide text-primary">
              PLUS
            </span>
          ) : null}
          {/* Space stays reserved so tiles never jump when the check resolves */}
          <span
            aria-hidden={plus !== "free"}
            className={`-mt-1 pb-1.5 text-center text-xs text-muted-foreground underline ${plus === "free" ? "" : "invisible"}`}
          >
            What's this?
          </span>
        </>
      ) : null}
    </Link>
  );
}

function Index() {
  const display = useHomePlusDisplay();
  return (
    <Screen>
      <header className="flex items-center gap-2.5 px-5 pt-4">
        <AppLogo />
        <span className="min-w-0 truncate text-base font-semibold">Next Sober Hour</span>
        <span
          data-plus-indicator={display}
          aria-hidden={display !== "plus"}
          className={`flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap text-primary ${display === "plus" ? "" : "invisible"}`}
        >
          <Crown className="size-3" aria-hidden />
          <span className="sr-only min-[400px]:not-sr-only">Sober Hour </span>Plus
        </span>
        <HelpButton />
      </header>

      {/* Zone 1 — Right now */}

      <div className="flex flex-wrap gap-2 px-4 pt-4 pb-1">
        <a
          href="tel:988"
          className="flex shrink-0 items-center gap-1.5 min-h-12 rounded-full bg-destructive/15 px-4 py-2.5 text-sm font-semibold text-destructive"
        >
          <span className="size-2 rounded-full bg-destructive" /> 988
        </a>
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
        <DisclaimerButton className="shrink-0 min-h-12" />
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
          <p className="mt-1.5 text-sm">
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
        <div className="[&_img]:object-contain [&_img]:filter-none!">
          <ListCard to="/nearby" image={nearbyImg} title="Near me" icon={Map} />
        </div>
      </div>

      {/* Plus bar — neutral while checking, member wording only once confirmed */}
      <div className="px-4 pt-2.5">
        <Link
          to="/plus"
          className="flex min-h-12 items-center gap-2.5 rounded-2xl bg-surface px-4 py-3"
        >
          <Crown className={`size-4 shrink-0 text-primary ${display === "neutral" ? "invisible" : ""}`} />
          <span className="text-sm font-semibold">
            {display === "free" ? "Sober Hour Plus: see what's included" : display === "plus" ? "You have Sober Hour Plus" : "Sober Hour Plus"}
          </span>
        </Link>
      </div>

      {/* Find me something to do — fixed PLUS label; gated entry, /pick stays free */}
      <div className="px-4 pt-2.5">
        <Link
          to="/find-something"
          className="relative block overflow-hidden rounded-2xl bg-surface shadow-soft"
        >
          <div className="relative aspect-[16/9]">
            <Pic src={activities} icon={Sparkles} className="photo-lift absolute inset-0 size-full object-cover" />
            <div className="scrim-warm absolute inset-0" />
            {display === "free" ? (
              <span className="absolute top-2 left-2 rounded-full bg-background/90 px-2 py-0.5 text-xs font-bold tracking-wide text-primary">
                PLUS
              </span>
            ) : null}
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="text-lg font-semibold">Find me something to do</p>
              <p className="text-sm opacity-90">A mini-adventure for the next hour</p>
            </div>
          </div>
          <span
            aria-hidden={display !== "free"}
            className={`block py-2 text-center text-xs text-muted-foreground underline ${display === "free" ? "" : "invisible"}`}
          >
            What's this?
          </span>
        </Link>
      </div>

      <HomePlusContext.Provider value={display}>
        <HomeFeaturedPair />
      </HomePlusContext.Provider>

      {/* Zone 4 — Explore */}
      <SectionTitle>Explore</SectionTitle>
      <div className="grid grid-cols-3 gap-2.5 px-4" data-explore-grid="">
        <ExploreTile to="/gameday" image={gameday} label="Game day" icon={Trophy} plus={display} />
        <ExploreTile to="/faith" image={faith} label="Faith & quiet" icon={Church} />
        <ExploreTile to="/mocktails" image={mocktails} label="Drink ideas" icon={CupSoda} plus={display} />
        <ExploreTile to="/animals" image={animalsImg} label="Animal lovers" icon={PawPrint} plus={display} />
        <ExploreTile to="/activities" image={activitiesTile} label="Activities" icon={Sparkles} plus={display} />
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
