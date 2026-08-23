import coffeeImg from "@/assets/coffee.jpg";
import leaveImg from "@/assets/leave.jpg";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy, CupSoda, Users, Timer, PartyPopper } from "lucide-react";
import gameday from "@/assets/gameday.jpg";
import mocktails from "@/assets/mocktails.jpg";
import support from "@/assets/support.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/gameday")({
  head: () => ({
    meta: [
      { title: "Game Day — Stay Sober at the Game" },
      {
        name: "description",
        content:
          "Visual game-day plan: what to order, where to stand, who to text and how to get home.",
      },
      { property: "og:title", content: "Game Day, Sober" },
      { property: "og:description", content: "A plan for tailgates, bars and stadiums." },
    ],
  }),
  component: GameDay,
});

function GameDay() {
  return (
    <Screen>
      <TopBar title="Game day" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={gameday}
          alt="Stadium crowd under floodlights"
          loading="lazy" decoding="async"
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
          <Trophy className="size-5 text-accent" />
          <p className="text-lg font-semibold">Me at the game</p>
        </div>
      </section>

      <SectionTitle>Order this</SectionTitle>
      <ImageRow
        items={[
          { image: mocktails, title: "Soda + lime", caption: "Looks the same", to: "/mocktails" },
          { image: mocktails, title: "Frozen lemonade", caption: "Cold, sharp", to: "/mocktails" },
          { image: coffeeImg, title: "Coffee run", caption: "Halftime", to: "/pick", search: { k: "gameday" } },
        ]}
      />

      <SectionTitle>Pick your spot</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "gameday" }} image={gameday} title="Stay in the seats" icon={Timer} />
        <PhotoCard to="/support" image={support} title="Text a buddy" icon={Users} />
        <PhotoCard to="/mocktails" image={mocktails} title="Drink swap" icon={CupSoda} />
        <PhotoCard to="/leave" image={leaveImg} title="Leave at the 4th" icon={Trophy} />
      </div>

      <div className="grid gap-2.5 px-5 pt-6">
        <LinkButton to="/game-plan" icon={Trophy}>
          Build my game plan
        </LinkButton>
        <LinkButton to="/hour" search={{ m: 60, a: "Game day" }} tone="warm" icon={Timer}>
          Get through this quarter
        </LinkButton>
        <LinkButton to="/support" tone="quiet" icon={Users}>
          Line up a ride home
        </LinkButton>
        <LinkButton to="/win" search={{ m: 60 }} tone="quiet" icon={PartyPopper}>
          I stayed sober — celebrate
        </LinkButton>
      </div>

    </Screen>
  );
}
