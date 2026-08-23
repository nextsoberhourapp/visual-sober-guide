import { createFileRoute } from "@tanstack/react-router";
import { Heart, Sparkles, MessageSquare, Users } from "lucide-react";
import dating from "@/assets/dating.jpg";
import mocktails from "@/assets/mocktails.jpg";
import myself from "@/assets/myself.jpg";
import support from "@/assets/support.jpg";
import activities from "@/assets/activities.jpg";
import exitlineImg from "@/assets/exitline.jpg";
import rooftopImg from "@/assets/rooftop.jpg";
import coffeeImg from "@/assets/coffee.jpg";
import outsideImg from "@/assets/outside.jpg";
import {
  ImageRow,
  LinkButton,
  MoreOptions,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";

export const Route = createFileRoute("/confidence")({
  head: () => ({
    meta: [
      { title: "Dating & Confidence — Sober and Steady" },
      {
        name: "description",
        content:
          "Picture-first support for dates, intimacy and social confidence without a drink in your hand.",
      },
      { property: "og:title", content: "Dating & Confidence" },
      { property: "og:description", content: "Show up as you. No drink needed." },
    ],
  }),
  component: Confidence,
});

function Confidence() {
  return (
    <Screen>
      <TopBar title="Dating & confidence" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={dating}
          alt="Two adults on a rooftop date with alcohol-free drinks"
          loading="lazy" decoding="async"
          width={1024}
          height={768}
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Show up as you.
        </p>
      </section>

      <div className="pt-4">
        <VoiceBar text="You don't need a drink to be interesting. Order first, hold it, breathe." />
      </div>

      <SectionTitle>Pick one</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/mocktails" image={mocktails} title="Order first" icon={Sparkles} />
        <PhotoCard to="/leave" image={exitlineImg} title="Exit line" icon={MessageSquare} />
      </div>

      <MoreOptions>
        <div className="grid grid-cols-2 gap-3">
          <PhotoCard to="/myself" image={myself} title="Calm my nerves" icon={Heart} />
          <PhotoCard to="/support" image={support} title="Text my person" icon={Users} />
        </div>
      </MoreOptions>

      <SectionTitle>Sober date ideas</SectionTitle>
      <ImageRow
        items={[
          { image: rooftopImg, title: "Rooftop, no bar", caption: "60 min" },
          { image: coffeeImg, title: "Coffee tasting", caption: "45 min" },
          { image: outsideImg, title: "Sunset walk", caption: "30 min" },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/hour" search={{ m: 60, a: "Stay steady" }} icon={Heart}>
          Start my hour
        </LinkButton>
      </div>
    </Screen>
  );
}
