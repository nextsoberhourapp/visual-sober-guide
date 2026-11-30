import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { loadWins, winTotals } from "@/lib/profile";
import { Share2, Flame, Trophy, Clock } from "lucide-react";
import { shareText } from "@/lib/native";
import flex from "@/assets/flex.jpg";
import progress from "@/assets/progress.jpg";
import gameday from "@/assets/gameday/stay-in-the-seats.jpg";
import bowling from "@/assets/bowling.jpg";
import {
  ActionButton,
  LinkButton,
  MoreOptions,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";

export const Route = createFileRoute("/flex")({
  head: () => ({
    meta: [
      { title: "Sober Flex — Show Off the Hour You Won" },
      {
        name: "description",
        content:
          "Turn the hour you just protected into a shareable card. One hour, one choice, on the record.",
      },
      { property: "og:title", content: "Sober Flex" },
      { property: "og:description", content: "You protected the hour. Flex it." },
    ],
  }),
  component: Flex,
});

function Flex() {
  const [totals, setTotals] = useState(() => winTotals([]));
  useEffect(() => setTotals(winTotals(loadWins())), []);
  return (
    <Screen>
      <TopBar title="Sober flex" back="/progress" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={flex}
          alt="Adult standing tall in golden hour light"
          loading="lazy" decoding="async"
          width={1024}
          height={768}
          className="h-64 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-display text-4xl font-semibold">Hour won.</p>
          {totals.count > 0 && (
            <p className="text-xs text-muted-foreground">{totals.hours} hours protected</p>
          )}
        </div>
        <span className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-background/60 backdrop-blur-sm">
          <Flame className="size-5 text-accent" />
        </span>
      </section>

      <div className="pt-4">
        <VoiceBar text="You got through it. That counts. Share it or keep it." />
      </div>

      <div className="grid gap-2.5 px-5 pt-5">
        <ActionButton
          icon={Share2}
          onClick={() => {
            const text = totals.count
              ? `${totals.hours} hours protected, one hour at a time.`
              : "Protecting one hour at a time.";
            void shareText({ text }).then((shared) => {
              if (!shared) navigator.clipboard?.writeText(text);
            });
          }}
        >Share my flex</ActionButton>
      </div>

      <MoreOptions>
        <div className="grid gap-2.5">
          <LinkButton to="/progress" tone="quiet" icon={Trophy}>
            See all my proof
          </LinkButton>
          <LinkButton to="/hour" search={{ m: 60, a: "Sober flex" }} tone="quiet" icon={Clock}>
            Start another hour
          </LinkButton>
        </div>
      </MoreOptions>

      <SectionTitle>Ideas for your next hour</SectionTitle>
      <div className="grid grid-cols-3 gap-3 px-5">
        {[
          { img: gameday, label: "Game night" },
          { img: bowling, label: "Bowling" },
          { img: progress, label: "Sunrise" },
        ].map((c) => (
          <figure key={c.label} className="relative overflow-hidden rounded-2xl">
            <img src={c.img} alt="" loading="lazy" decoding="async" className="h-24 w-full object-cover" />
            <div className="absolute inset-0 scrim" />
            <figcaption className="absolute inset-x-0 bottom-0 p-2 text-sm font-semibold">
              {c.label}
            </figcaption>

          </figure>
        ))}
      </div>
    </Screen>
  );
}
