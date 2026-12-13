import { createFileRoute } from "@tanstack/react-router";
import { freePassState } from "@/lib/free-pass";
import { CloudLightning, Users, Frown, Clock3, PartyPopper } from "lucide-react";
import triggers from "@/assets/triggers.jpg";
import gameday from "@/assets/gameday/stay-in-the-seats.jpg";
import support from "@/assets/support.jpg";
import myself from "@/assets/myself.jpg";
import activities from "@/assets/activities.jpg";
import lonelyImg from "@/assets/lonely.jpg";
import celebrateImg from "@/assets/celebrate.jpg";
import boredImg from "@/assets/bored.jpg";
import walkImg from "@/assets/walk.jpg";
import {
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/triggers")({
  head: () => ({
    meta: [
      { title: "Triggers — Name It, Then Beat It" },
      {
        name: "description",
        content:
          "Tap the picture that matches your trigger and get a short, specific move for the next hour.",
      },
      { property: "og:title", content: "Triggers" },
      { property: "og:description", content: "Name it in one tap." },
    ],
  }),
  component: Triggers,
});

function Triggers() {
  return (
    <Screen>
      <TopBar title="Triggers" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={triggers}
          alt="Rainy window with city lights"
          loading="lazy" decoding="async"
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
          <CloudLightning className="size-5 text-primary" />
          <p className="text-lg font-semibold">What set this off?</p>
        </div>
      </section>

      <SectionTitle>Tap what fits</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "quiet" }} image={triggers} title="Stress" icon={CloudLightning} />
        <PhotoCard to="/support" image={lonelyImg} title="Loneliness" icon={Frown} />
        <PhotoCard to="/gameday" state={freePassState("/gameday")} image={gameday} title="Crowd" icon={Users} />
        <PhotoCard to="/pick" search={{ k: "social" }} image={celebrateImg} title="Celebration" icon={PartyPopper} />
        <PhotoCard to="/pick" search={{ k: "creative" }} image={boredImg} title="Boredom" icon={Clock3} />
        <PhotoCard to="/pick" search={{ k: "outside" }} image={walkImg} title="End of day" icon={Clock3} />
      </div>

      <div className="px-5 pt-6">
        <LinkButton to="/hour" search={{ m: 15, a: "Take a breather" }} icon={CloudLightning}>
          Ride it out 15 minutes
        </LinkButton>
      </div>
    </Screen>
  );
}
