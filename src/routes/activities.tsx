import { createFileRoute } from "@tanstack/react-router";
import { Footprints, Dumbbell, Film, Utensils, Music, Sparkles, PawPrint } from "lucide-react";
import activities from "@/assets/activities.jpg";
import animalsImg from "@/assets/animals.jpg";
import mocktails from "@/assets/mocktails.jpg";
import gameday from "@/assets/gameday.jpg";
import faith from "@/assets/faith.jpg";
import support from "@/assets/support.jpg";
import myself from "@/assets/myself.jpg";
import bowling from "@/assets/bowling.jpg";
import art from "@/assets/art.jpg";
import gymImg from "@/assets/gym.jpg";
import outsideImg from "@/assets/outside.jpg";
import dogpark from "@/assets/dogpark.jpg";
import catcafe from "@/assets/catcafe.jpg";
import flex from "@/assets/flex.jpg";
import {
  ImageRow,
  LinkButton,
  MoreOptions,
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
          loading="lazy" decoding="async"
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
          { image: mocktails, title: "Make a drink", to: "/pick", search: { k: "drink" } },
          { image: faith, title: "Sit quiet", to: "/pick", search: { k: "quiet" } },
          { image: support, title: "Text someone", to: "/support" },
        ]}
      />

      <SectionTitle>Pick your mood</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "move" }} image={myself} title="Get moving" icon={Footprints} />
        <PhotoCard to="/pick" search={{ k: "gameday" }} image={gameday} title="Watch something" icon={Film} />
        <PhotoCard to="/mocktails" image={mocktails} title="Cook or eat" icon={Utensils} />
        <PhotoCard to="/pick" search={{ k: "outside" }} image={outsideImg} title="Get outside" icon={Sparkles} />
        <PhotoCard to="/pick" search={{ k: "creative" }} image={art} title="Make something" icon={Music} />
        <PhotoCard to="/animals" image={animalsImg} title="Animal lovers" icon={PawPrint} />
        <PhotoCard to="/pick" search={{ k: "move" }} image={gymImg} title="Gym" icon={Dumbbell} />
      </div>

      <MoreOptions>
        <ImageRow
          items={[
            { image: bowling, title: "Go bowling", caption: "60 min", to: "/pick", search: { k: "social" } },
            { image: art, title: "Paint an hour", caption: "45 min", to: "/pick", search: { k: "creative" } },
            { image: support, title: "Call a friend", caption: "15 min", to: "/support" },
          ]}
        />
      </MoreOptions>

      <SectionTitle>Picked for you</SectionTitle>
      <ImageRow
        items={[
          { image: outsideImg, title: "Evening walk", caption: "Your usual 8pm dip", to: "/pick", search: { k: "outside" } },
          { image: bowling, title: "Bowling league", caption: "Friday nights", to: "/pick", search: { k: "social" } },
          { image: faith, title: "Quiet time", caption: "Sunday mornings", to: "/pick", search: { k: "faith" } },
        ]}
      />

      <SectionTitle>More to try</SectionTitle>
      <ImageRow
        items={[
          { image: gymImg, title: "Lift for 20", caption: "20 min", to: "/pick", search: { k: "move" } },
          { image: dogpark, title: "Dog park loop", caption: "30 min", to: "/animals" },
          { image: catcafe, title: "Cat cafe visit", caption: "45 min", to: "/animals" },
          { image: mocktails, title: "Cold and fizzy", caption: "10 min", to: "/mocktails" },
          { image: gameday, title: "Catch the game", caption: "60 min", to: "/gameday" },
          { image: flex, title: "Log a sober win", caption: "5 min", to: "/flex" },
        ]}
      />


      <div className="px-5 pt-6">
        <LinkButton to="/pick" icon={Sparkles}>
          Start the hour with one
        </LinkButton>
      </div>
    </Screen>
  );
}
