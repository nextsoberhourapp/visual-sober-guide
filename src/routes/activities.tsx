import { createFileRoute } from "@tanstack/react-router";
import { Footprints, Dumbbell, Film, Utensils, Music, Sparkles } from "lucide-react";
import activities from "@/assets/activities.jpg";
import mocktails from "@/assets/mocktails.jpg";
import gameday from "@/assets/gameday.jpg";
import faith from "@/assets/faith.jpg";
import support from "@/assets/support.jpg";
import myself from "@/assets/myself.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/activities")({
  head: () => ({
    meta: [
      { title: "Do This Instead — Sober Activity Ideas" },
      {
        name: "description",
        content:
          "Picture-first activity ideas sized to 5, 15 or 60 minutes, picked for how you feel right now.",
      },
      { property: "og:title", content: "Do This Instead" },
      { property: "og:description", content: "Pick a picture, fill the hour." },
    ],
  }),
  component: Activities,
});

function Activities() {
  return (
    <Screen>
      <TopBar title="Do this instead" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={activities}
          alt="Adults hiking at sunset"
          loading="lazy"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Fill the hour.
        </p>
      </section>

      <SectionTitle>5 minutes</SectionTitle>
      <ImageRow
        items={[
          { image: mocktails, title: "Make a drink" },
          { image: faith, title: "Sit quiet" },
          { image: support, title: "Text someone" },
        ]}
      />

      <SectionTitle>Pick your mood</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/activities" image={myself} title="Get moving" icon={Footprints} />
        <PhotoCard to="/activities" image={gameday} title="Watch something" icon={Film} />
        <PhotoCard to="/mocktails" image={mocktails} title="Cook or eat" icon={Utensils} />
        <PhotoCard to="/activities" image={activities} title="Get outside" icon={Sparkles} />
        <PhotoCard to="/activities" image={support} title="Music" icon={Music} />
        <PhotoCard to="/activities" image={myself} title="Gym" icon={Dumbbell} />
      </div>

      <SectionTitle>Picked for you</SectionTitle>
      <ImageRow
        items={[
          { image: activities, title: "Evening walk", caption: "Your usual 8pm dip" },
          { image: gameday, title: "Watch the game", caption: "Sober seats" },
          { image: faith, title: "Quiet time", caption: "Sunday mornings" },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/hour" icon={Sparkles}>
          Start the hour with one
        </LinkButton>
      </div>
    </Screen>
  );
}
