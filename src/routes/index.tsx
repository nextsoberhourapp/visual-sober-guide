import { createFileRoute, Link } from "@tanstack/react-router";
import {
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
  Phone,
  MessageSquare,
  BookOpen,
  User,
  CalendarClock,
  Sun,
  Users,
} from "lucide-react";
import hero from "@/assets/home/hero-home.jpg";
import leave from "@/assets/home/leave-home.jpg";
import myselfHome from "@/assets/home/myself-home.jpg";
import gameday from "@/assets/home/gameday-home.jpg";
import faith from "@/assets/home/faith-home.jpg";
import mocktails from "@/assets/home/mocktails-home.jpg";
import activities from "@/assets/home/activities-home.jpg";
import triggers from "@/assets/home/triggers-home.jpg";
import progress from "@/assets/home/progress-home.jpg";
import story from "@/assets/home/story-home.jpg";
import companionImg from "@/assets/companion.jpg";
import blueprintImg from "@/assets/blueprint.jpg";
import outsideImg from "@/assets/outside.jpg";
import gymImg from "@/assets/gym.jpg";
import myselfImg from "@/assets/myself.jpg";
import supportImg from "@/assets/support.jpg";
import artImg from "@/assets/art.jpg";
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
      {/* 1. Emergency strip */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-4 pb-1">
        <a
          href="https://m.uber.com/ul/"
          target="_blank"
          rel="noreferrer"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold"
        >
          <Car className="size-3.5 text-primary" /> Uber
        </a>
        <a
          href="https://ride.lyft.com/"
          target="_blank"
          rel="noreferrer"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold"
        >
          <Car className="size-3.5 text-primary" /> Lyft
        </a>
        <Link
          to="/support"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold"
        >
          <Phone className="size-3.5 text-primary" /> Safe person
        </Link>
        <a
          href="tel:988"
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-destructive/15 px-3.5 py-2 text-xs font-semibold text-destructive"
        >
          <span className="size-1.5 rounded-full bg-destructive" /> 988
        </a>
      </div>

      {/* 2. Right now */}
      <section className="relative mx-5 mt-3 h-[52svh] min-h-72 overflow-hidden rounded-3xl ring-2 ring-destructive/40 ring-offset-2 ring-offset-background">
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
            Right now
          </p>
          <h1 className="mt-2 text-3xl leading-[1.1] font-semibold">
            I want to drink right now.
          </h1>
          <div className="mt-4 flex gap-2.5">
            {minutes.map((m) => (
              <Link
                key={m}
                to="/hour"
                search={{ m }}
                className={
                  m === 15
                    ? "flex-1 rounded-2xl bg-destructive py-3 text-center text-destructive-foreground shadow-lg shadow-destructive/20 transition-transform active:scale-95"
                    : "flex-1 rounded-2xl bg-background/60 py-3 text-center text-foreground backdrop-blur-md transition-transform active:scale-95"
                }
              >
                <span className="block text-xl font-semibold">{m}</span>
                <span className={m === 15 ? "text-[11px] text-destructive-foreground/80" : "text-[11px] text-muted-foreground"}>min</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Before I go in / leave */}
      <SectionTitle>Quick options</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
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
      </div>

      <MoreOptions>
        <div className="grid grid-cols-2 gap-3">
          <PhotoCard
            to="/myself"
            image={myselfHome}
            title="I can handle this"
            icon={HandHeart}
            scrimClass="scrim-warm"
          />
          <PhotoCard
            to="/hour"
            search={{ m: 15 }}
            image={outsideImg}
            title="Remind me later"
            icon={CalendarClock}
            scrimClass="scrim-warm"
          />
        </div>
      </MoreOptions>

      {/* 4. Different by design */}
      <div className="px-5 pt-5">
        <Link
          to="/guide"
          className="flex items-center justify-between rounded-2xl bg-surface p-4"
        >
          <span className="text-sm font-semibold">
            What makes Next Sober Hour different?
          </span>
          <span className="text-xs text-muted-foreground">App guide</span>
        </Link>
      </div>

      {/* 5. Scenarios */}
      <SectionTitle>Scenarios for right now</SectionTitle>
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

      {/* 6-7. AI companion + voice */}
      <SectionTitle>My sober support companion</SectionTitle>
      <div className="grid gap-3 px-5">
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
          to="/companion"
          image={supportImg}
          title="Start voice guide"
          caption="You control every move"
          icon={Mic}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
      </div>

      {/* 8. Prepare ahead */}
      <SectionTitle>Prepare ahead</SectionTitle>
      <div className="grid gap-3 px-5">
        <PhotoCard
          to="/blueprint"
          image={blueprintImg}
          title="My tempting hour blueprint"
          caption="Build my plan"
          icon={Map}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
      </div>

      {/* 9. My sober activity */}
      <SectionTitle>Not craving — just restless?</SectionTitle>
      <div className="grid gap-3 px-5">
        <PhotoCard
          to="/pick"
          image={activities}
          title="Find me something to do"
          icon={Sparkles}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
      </div>
      <div className="grid grid-cols-4 gap-3 px-5 pt-3">
        <IconTile to="/activities" icon={Sparkles} label="Activities" />
        <IconTile to="/nearby" icon={Map} label="Near me" tone="plain" />
        <IconTile to="/support" icon={Car} label="Safe ride" tone="warm" />
        <IconTile to="/support" icon={Users} label="My people" tone="plain" />
      </div>

      {/* 10. Plans + progress */}
      <SectionTitle>Plan and progress</SectionTitle>
      <div className="grid gap-3 px-5">
        <PhotoCard
          to="/blueprint"
          image={outsideImg}
          title="Plan my evening"
          caption="Tonight, hour by hour"
          icon={CalendarClock}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/blueprint"
          image={gymImg}
          title="Plan my sober day"
          caption="Wake to sleep"
          icon={Sun}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
        <PhotoCard
          to="/progress"
          image={progress}
          title="View my progress"
          caption="Blocks you finished"
          icon={Clock}
          className="aspect-[16/9]"
          scrimClass="scrim-warm"
        />
      </div>

      {/* 11. Profile + dating */}
      <SectionTitle>Make it mine</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/profile" image={myselfImg} title="My profile" caption="Personalize" icon={User} scrimClass="scrim-warm" />
        <PhotoCard to="/confidence" image={dating} title="Dating & intimacy" caption="Optional · 18+" icon={Heart} scrimClass="scrim-warm" />
      </div>

      {/* 12. Your story */}
      <SectionTitle>Your story</SectionTitle>
      <div className="grid gap-3 px-5">
        <PhotoCard
          to="/flex"
          image={flexImg}
          title="Sober flex"
          caption="Share my story"
          icon={Flame}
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
      </div>

      {/* 13. Meeting + trial */}
      <SectionTitle>Next step</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/support" image={supportImg} title="Find a meeting" caption="Local & online" icon={Users} scrimClass="scrim-warm" />
        <PhotoCard to="/plus" image={artImg} title="Start free 7-day trial" caption="Cancel anytime" icon={Sparkles} scrimClass="scrim-warm" />
      </div>

      {/* 14. Medical disclaimer */}
      <div className="px-5 pt-6">
        <div className="rounded-2xl border-l-2 border-destructive bg-surface p-4">
          <p className="text-xs font-semibold tracking-wide text-destructive uppercase">
            Medical disclaimer
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Stopping suddenly can be dangerous for people with alcohol dependence. If
            you drink heavily every day, talk to a doctor first. In an emergency call
            911 or 988. This app is support, not medical advice.
          </p>
        </div>
      </div>
    </Screen>
  );
}
