import { createFileRoute } from "@tanstack/react-router";
import { Wind, Footprints, Droplets, Timer } from "lucide-react";
import myself from "@/assets/myself.jpg";
import activities from "@/assets/activities.jpg";
import mocktails from "@/assets/mocktails.jpg";
import progress from "@/assets/progress.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/myself")({
  head: () => ({
    meta: [
      { title: "I Can Handle This — Quiet Tools" },
      {
        name: "description",
        content:
          "Low-key tools for riding out a craving alone: breathe, move, hydrate and mark the hour.",
      },
      { property: "og:title", content: "I Can Handle This" },
      { property: "og:description", content: "Quiet tools, no talking required." },
    ],
  }),
  component: Myself,
});

function Myself() {
  return (
    <Screen>
      <TopBar title="I can handle this" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={myself}
          alt="Adult walking at dusk"
          loading="lazy" decoding="async"
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          You've done harder things.
        </p>
      </section>

      <SectionTitle>Pick one. Two minutes.</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "quiet" }} image={progress} title="Box breathing" icon={Wind} />
        <PhotoCard to="/pick" search={{ k: "outside" }} image={activities} title="Walk outside" icon={Footprints} />
        <PhotoCard to="/pick" search={{ k: "drink" }} image={mocktails} title="Cold drink" icon={Droplets} />
        <PhotoCard to="/pick" search={{ k: "quiet" }} image={progress} title="Ride the wave" icon={Timer} />
      </div>

      <SectionTitle>The urge fades</SectionTitle>
      <ImageRow
        items={[
          { image: progress, title: "Peaks at 8 min", to: "/hour", search: { m: 15 } },
          { image: myself, title: "Gone by 20", to: "/hour", search: { m: 30 } },
          { image: activities, title: "You're still here", to: "/progress" },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/hour" search={{ m: 15 }} icon={Timer}>
          Start a 15-minute hour
        </LinkButton>
      </div>
    </Screen>
  );
}
