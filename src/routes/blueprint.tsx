import { createFileRoute } from "@tanstack/react-router";
import { Map, Car, Users, CupSoda, MessageSquare } from "lucide-react";
import blueprint from "@/assets/blueprint.jpg";
import gameday from "@/assets/gameday.jpg";
import mocktails from "@/assets/mocktails.jpg";
import support from "@/assets/support.jpg";
import activities from "@/assets/activities.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/blueprint")({
  head: () => ({
    meta: [
      { title: "Blueprint — Prepare Before the Event" },
      {
        name: "description",
        content:
          "Build a simple plan ahead of a wedding, tailgate or dinner: your drink, your ride, your exit.",
      },
      { property: "og:title", content: "Blueprint" },
      { property: "og:description", content: "Decide now, not there." },
    ],
  }),
  component: Blueprint,
});

function Blueprint() {
  return (
    <Screen>
      <TopBar title="Blueprint" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={blueprint}
          alt="Notebook and phone on a desk"
          loading="lazy" decoding="async"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
          <Map className="size-5 text-primary" />
          <p className="text-lg font-semibold">Decide now, not there.</p>
        </div>
      </section>

      <SectionTitle>Your four choices</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/mocktails" image={mocktails} title="My drink" icon={CupSoda} />
        <PhotoCard to="/support" image={support} title="My person" icon={Users} />
        <PhotoCard to="/leave" image={activities} title="My exit line" icon={MessageSquare} />
        <PhotoCard to="/support" image={blueprint} title="My ride" icon={Car} />
      </div>

      <SectionTitle>Coming up</SectionTitle>
      <ImageRow
        items={[
          { image: gameday, title: "Saturday game", caption: "Plan ready", to: "/gameday" },
          { image: activities, title: "Work dinner", caption: "Add a plan", to: "/pick", search: { k: "social" } },
          { image: support, title: "Wedding", caption: "Add a plan", to: "/pick", search: { k: "social" } },
        ]}
      />

      <div className="px-5 pt-6">
        <LinkButton to="/profile" icon={Map}>
          Save my blueprint
        </LinkButton>
      </div>
    </Screen>
  );
}
