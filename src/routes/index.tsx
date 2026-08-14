import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Anchor,
  DoorOpen,
  HandHeart,
  Trophy,
  Clock,
  Sparkles,
  Church,
  CupSoda,
  CloudLightning,
  Map,
  Car,
  Mic,
  Heart,
  Flame,
  PawPrint,
} from "lucide-react";
import hero from "@/assets/home/hero-home.jpg";
import stay from "@/assets/home/stay-home.jpg";
import leave from "@/assets/home/leave-home.jpg";
import myself from "@/assets/home/myself-home.jpg";
import gameday from "@/assets/home/gameday-home.jpg";
import faith from "@/assets/home/faith-home.jpg";
import mocktails from "@/assets/home/mocktails-home.jpg";
import activities from "@/assets/home/activities-home.jpg";
import triggers from "@/assets/home/triggers-home.jpg";
import progress from "@/assets/home/progress-home.jpg";
import story from "@/assets/home/story-home.jpg";
import dating from "@/assets/dating.jpg";
import flexImg from "@/assets/flex.jpg";
import animalsImg from "@/assets/animals.jpg";
import {
  PhotoCard,
  IconTile,
  MoreOptions,
  Screen,
  SectionTitle,
} from "@/components/visual";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Next Sober Hour — Get Through the Next Hour" },
      {
        name: "description",
        content:
          "A calm, visual companion that helps adults get through the next 15, 30, or 60 minutes without alcohol.",
      },
      { property: "og:title", content: "Next Sober Hour — Get Through the Next Hour" },
      {
        property: "og:description",
        content: "Tap a picture. Start your hour. Stay steady.",
      },
    ],
  }),
  component: Index,
});

const minutes = [15, 30, 60] as const;

function Index() {
  return (
    <Screen>
      <section className="relative h-[54svh] min-h-80 w-full overflow-hidden">
        <img
          src={hero}
          alt="Adult holding an alcohol-free drink at sunset"
          width={1024}
          height={768}
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 scrim-warm" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Next Sober Hour
          </p>
          <h1 className="mt-2 text-3xl leading-[1.1] font-semibold">
            Just the next hour.
          </h1>
          <div className="mt-4 flex gap-2.5">
            {minutes.map((m) => (
              <Link
                key={m}
                to="/hour"
                search={{ m }}
                className="flex-1 rounded-2xl bg-background/60 py-3 text-center backdrop-blur-md transition-transform active:scale-95"
              >
                <span className="block text-xl font-semibold">{m}</span>
                <span className="text-[11px] text-muted-foreground">min</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <SectionTitle>What's happening right now?</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard
          to="/hour"
          image={stay}
          title="Help me stay sober"
          caption="Steady me now"
          icon={Anchor}
          tall
          scrimClass="scrim-warm"
        />
        <div className="grid gap-3">
          <PhotoCard
            to="/leave"
            image={leave}
            title="I need to leave"
            icon={DoorOpen}
            scrimClass="scrim-warm"
          />
          <PhotoCard
            to="/myself"
            image={myself}
            title="I can handle this"
            icon={HandHeart}
            scrimClass="scrim-warm"
          />
        </div>
      </div>

      <SectionTitle>Where you are</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/gameday" image={gameday} title="Game day" icon={Trophy} scrimClass="scrim-warm" />
        <PhotoCard to="/triggers" image={triggers} title="Triggers" icon={CloudLightning} scrimClass="scrim-warm" />
        <PhotoCard to="/faith" image={faith} title="Faith & quiet" icon={Church} scrimClass="scrim-warm" />
        <PhotoCard to="/mocktails" image={mocktails} title="Drink ideas" icon={CupSoda} scrimClass="scrim-warm" />
      </div>

      <MoreOptions>
        <div className="grid grid-cols-2 gap-3">
          <PhotoCard to="/confidence" image={dating} title="Dating & confidence" icon={Heart} scrimClass="scrim-warm" />
          <PhotoCard to="/flex" image={flexImg} title="Sober flex" icon={Flame} scrimClass="scrim-warm" />
          <PhotoCard to="/animals" image={animalsImg} title="Animal lovers" icon={PawPrint} scrimClass="scrim-warm" />
        </div>
      </MoreOptions>

      <SectionTitle>Quick help</SectionTitle>
      <div className="grid grid-cols-4 gap-3 px-5">
        <IconTile to="/companion" icon={Mic} label="Voice" />
        <IconTile to="/support" icon={Car} label="Safe ride" tone="warm" />
        <IconTile to="/pick" icon={Sparkles} label="Do this" />
        <IconTile to="/blueprint" icon={Map} label="Plan ahead" tone="plain" />
      </div>

      <SectionTitle>Your hour</SectionTitle>
      <div className="grid gap-3 px-5">
        <PhotoCard
          to="/progress"
          image={progress}
          title="Proof of the hour"
          caption="See your streak"
          icon={Clock}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/stories"
          image={story}
          title="Real sober stories"
          caption="90 seconds each"
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/activities"
          image={activities}
          title="Something to do instead"
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
      </div>

      <div className="px-5 pt-6">
        <Link
          to="/plus"
          className="flex items-center justify-between rounded-2xl bg-surface p-4"
        >
          <span className="text-sm font-semibold">Unlock Sober Hour Plus</span>
          <span className="rounded-full grad-warm px-3 py-1 text-xs font-semibold text-accent-foreground">
            Try free
          </span>
        </Link>
      </div>

      <div className="px-5 pt-3">
        <Link
          to="/guide"
          className="flex items-center justify-between rounded-2xl bg-surface p-4"
        >
          <span className="text-sm font-semibold">How this app works</span>
          <span className="text-xs text-muted-foreground">App guide</span>
        </Link>
      </div>
    </Screen>
  );
}


