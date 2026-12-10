import { PlusRoute } from "@/components/PlusRoute";
import coffeeImg from "@/assets/coffee.jpg";
import leaveAtTheFourthImg from "@/assets/gameday/leave-at-the-4th.jpg";
import { createFileRoute } from "@tanstack/react-router";
import { Trophy, CupSoda, Users, Timer, PartyPopper } from "lucide-react";
import meAtTheGameImg from "@/assets/gameday/me-at-the-game.jpg.asset.json";
import mintLimeSodaImg from "@/assets/drinks/mint-lime-soda.jpg";
import lemonadeImg from "@/assets/drinks/lemonade.jpg";
import sparklingCitrusImg from "@/assets/drinks/sparkling-citrus.jpg";
import stayInTheSeatsImg from "@/assets/gameday/stay-in-the-seats.jpg";
import textABuddyImg from "@/assets/gameday/text-a-buddy.jpg";
import {
  ImageRow,
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
  Pic,
} from "@/components/visual";

export const Route = createFileRoute("/gameday")({
  head: () => ({
    meta: [
      { title: "Game Day — Stay Sober at the Game" },
      {
        name: "description",
        content:
          "What to hold, where to stand, how to get home. One hour at a time.",
      },
      { property: "og:title", content: "Game Day, Sober" },
      { property: "og:description", content: "Enjoy the game. Keep the hour." },
    ],
  }),
  component: GameDayRoute,
});

function GameDayRoute() {
  return (
    <PlusRoute feature="gameday">
      <GameDay />
    </PlusRoute>
  );
}

function GameDay() {
  return (
    <Screen>
      <TopBar title="Game day" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <Pic src={meAtTheGameImg.url} icon={Trophy} className="h-56 w-full object-cover" />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
          <Trophy className="size-5 text-accent" />
          <p className="text-lg font-semibold">Me at the game</p>
        </div>
      </section>

      <SectionTitle>Order this</SectionTitle>
      <ImageRow
        items={[
          { image: mintLimeSodaImg, title: "Soda + lime", caption: "Looks the same", to: "/mocktails" },
          { image: lemonadeImg, title: "Frozen lemonade", caption: "Cold, sharp", to: "/mocktails" },
          { image: coffeeImg, title: "Coffee run", caption: "Halftime", to: "/pick", search: { k: "gameday" } },
        ]}
      />

      <SectionTitle>Pick your spot</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/pick" search={{ k: "gameday" }} image={stayInTheSeatsImg} title="Stay in the seats" icon={Timer} />
        <PhotoCard to="/support" image={textABuddyImg} title="Text a buddy" icon={Users} />
        <PhotoCard to="/mocktails" image={sparklingCitrusImg} title="Drink swap" icon={CupSoda} />
        <PhotoCard to="/leave" image={leaveAtTheFourthImg} title="Leave at the 4th" icon={Trophy} />
      </div>

      <div className="grid gap-2.5 px-5 pt-6">
        <LinkButton to="/game-plan" icon={Trophy}>
          Plan this hour
        </LinkButton>
        <LinkButton to="/hour" search={{ m: 60, a: "Game day" }} tone="warm" icon={Timer}>
          Start this hour
        </LinkButton>
        <LinkButton to="/support" tone="quiet" icon={Users}>
          Get my ride now
        </LinkButton>
        <LinkButton to="/win" search={{ m: 60 }} tone="quiet" icon={PartyPopper}>
          Celebrate this hour
        </LinkButton>
      </div>

    </Screen>
  );
}
