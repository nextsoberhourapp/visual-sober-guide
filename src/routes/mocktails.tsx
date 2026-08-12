import { createFileRoute } from "@tanstack/react-router";
import { CupSoda, Flame, Leaf } from "lucide-react";
import mocktails from "@/assets/mocktails.jpg";
import hero from "@/assets/hero.jpg";
import activities from "@/assets/activities.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/mocktails")({
  head: () => ({
    meta: [
      { title: "Drink Ideas — Mocktails & Alcohol-Free Picks" },
      {
        name: "description",
        content:
          "Simple alcohol-free drinks and snacks you can order or make in two minutes.",
      },
      { property: "og:title", content: "Drink Ideas" },
      { property: "og:description", content: "Something cold in your hand, fast." },
    ],
  }),
  component: Mocktails,
});

function Mocktails() {
  return (
    <Screen>
      <TopBar title="Drink ideas" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={mocktails}
          alt="Three colorful mocktails"
          loading="lazy"
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Something cold in your hand.
        </p>
      </section>

      <SectionTitle>Make it in 2 minutes</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "drink" }} image={mocktails} title="Berry spritz" icon={CupSoda} />
        <PhotoCard to="/pick" search={{ k: "drink" }} image={hero} title="Citrus fizz" icon={Leaf} />
        <PhotoCard to="/pick" search={{ k: "drink" }} image={mocktails} title="Ginger mule" icon={Flame} />
        <PhotoCard to="/pick" search={{ k: "creative" }} image={activities} title="Snack instead" icon={Leaf} />
      </div>

      <SectionTitle>Order at the bar</SectionTitle>
      <ImageRow
        items={[
          { image: mocktails, title: "Soda + bitters", to: "/pick", search: { k: "drink" } },
          { image: hero, title: "Club soda + lime", to: "/pick", search: { k: "drink" } },
          { image: mocktails, title: "Iced ginger tonic", to: "/pick", search: { k: "drink" } },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/hour" icon={CupSoda}>
          Pour one and start the hour
        </LinkButton>
      </div>
    </Screen>
  );
}
