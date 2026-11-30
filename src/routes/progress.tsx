import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { loadWins, winTotals, type Win } from "@/lib/profile";
import { shareText } from "@/lib/native";
import { Share2, Flame, Clock }  from "lucide-react";
import progress from "@/assets/progress.jpg";
import myself from "@/assets/myself.jpg";
import gameday from "@/assets/gameday/stay-in-the-seats.jpg";
import faith from "@/assets/faith.jpg";
import {
  ActionButton,
  LinkButton,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Proof of the Hour — Hours You Protected" },
      {
        name: "description",
        content:
          "Every hour you protected, and a card you can share. One hour at a time.",
      },
      { property: "og:title", content: "Proof of the Hour" },
      { property: "og:description", content: "Hours you protected. Here's yours." },
    ],
  }),
  component: Progress,
});

const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

/** Last 7 days of locally stored wins, oldest first. */
function weekFrom(wins: Win[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, idx) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (6 - idx));
    const start = day.getTime();
    const end = start + 24 * 60 * 60 * 1000;
    const minutes = wins
      .filter((w) => w.at >= start && w.at < end)
      .reduce((n, w) => n + (w.minutes || 0), 0);
    return { d: dayLabels[day.getDay()]!, n: minutes };
  });
}

function Progress() {
  const [wins, setWins] = useState<Win[]>([]);
  useEffect(() => setWins(loadWins()), []);
  const totals = winTotals(wins);
  const week = weekFrom(wins);

  return (
    <Screen>
      <TopBar title="Proof of the hour" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={progress}
          alt="Sunrise over calm water"
          loading="lazy" decoding="async"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-display text-4xl font-semibold">
            {totals.weekMinutes < 60
              ? `${totals.weekMinutes} min`
              : `${totals.weekHours} ${totals.weekHours === 1 ? "hour" : "hours"}`}
          </p>
          <p className="text-xs text-muted-foreground">
            {totals.count
              ? `this week · ${totals.hours} total — proof you can trust yourself`
              : "this week — finish one moment and the proof starts here"}
          </p>
        </div>
        <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-background/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
          <Flame className="size-4 text-accent" /> hours won
        </span>
      </section>

      <div className="mt-5 flex items-end justify-between gap-2 px-5">
        {week.map((w, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className="w-full rounded-t-lg grad-calm"
              style={{
                height: `${8 + Math.round((w.n / Math.max(60, ...week.map((x) => x.n))) * 72)}px`,
              }}
            />
            <span className="text-[11px] text-muted-foreground">{w.d}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-2.5 px-5 pt-6">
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
        >Share this hour</ActionButton>
        <LinkButton to="/flex" tone="warm" icon={Flame}>
          Show my flex
        </LinkButton>
        <LinkButton to="/hour" search={{ m: 60, a: "Quiet hour" }} tone="quiet" icon={Clock}>
          Protect one more hour
        </LinkButton>
      </div>
      <SectionTitle>Ideas for your next hour</SectionTitle>
      <div className="grid grid-cols-3 gap-3 px-5">
        {[
          { img: gameday, label: "Game night" },
          { img: faith, label: "Sunday" },
          { img: myself, label: "After work" },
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
