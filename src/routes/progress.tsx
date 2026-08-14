import { createFileRoute } from "@tanstack/react-router";
import { Share2, Flame, Clock }  from "lucide-react";
import progress from "@/assets/progress.jpg";
import myself from "@/assets/myself.jpg";
import gameday from "@/assets/gameday.jpg";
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
      { title: "Proof of the Hour — Your Sober Progress" },
      {
        name: "description",
        content:
          "See every hour you got through, your streak and shareable proof of the wins you stacked.",
      },
      { property: "og:title", content: "Proof of the Hour" },
      { property: "og:description", content: "Every hour counts. Here's yours." },
    ],
  }),
  component: Progress,
});

const week = [
  { d: "M", n: 3 },
  { d: "T", n: 2 },
  { d: "W", n: 4 },
  { d: "T", n: 1 },
  { d: "F", n: 5 },
  { d: "S", n: 3 },
  { d: "S", n: 2 },
];

function Progress() {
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
          <p className="font-display text-4xl font-semibold">20 hours</p>
          <p className="text-xs text-muted-foreground">this week, one at a time</p>
        </div>
        <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-background/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
          <Flame className="size-4 text-accent" /> 6-day streak
        </span>
      </section>

      <div className="mt-5 flex items-end justify-between gap-2 px-5">
        {week.map((w, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className="w-full rounded-t-lg grad-calm"
              style={{ height: `${20 + w.n * 18}px` }}
            />
            <span className="text-[11px] text-muted-foreground">{w.d}</span>
          </div>
        ))}
      </div>

      <SectionTitle>Hours you're proud of</SectionTitle>
      <div className="grid grid-cols-3 gap-3 px-5">
        {[
          { img: gameday, label: "Game night" },
          { img: faith, label: "Sunday" },
          { img: myself, label: "After work" },
        ].map((c) => (
          <figure key={c.label} className="relative overflow-hidden rounded-2xl">
            <img src={c.img} alt="" loading="lazy" decoding="async" className="h-24 w-full object-cover" />
            <div className="absolute inset-0 scrim" />
            <figcaption className="absolute inset-x-0 bottom-0 p-2 text-[11px] font-semibold">
              {c.label}
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="grid gap-2.5 px-5 pt-6">
        <ActionButton
          icon={Share2}
          onClick={() => {
            const text = "20 hours sober, one hour at a time.";
            if (typeof navigator !== "undefined" && navigator.share) {
              void navigator.share({ text });
            } else {
              navigator.clipboard?.writeText(text);
            }
          }}
        >Share my proof</ActionButton>
        <LinkButton to="/flex" tone="warm" icon={Flame}>
          Sober flex
        </LinkButton>
        <LinkButton to="/hour" tone="quiet" icon={Clock}>
          Start another hour
        </LinkButton>
      </div>
    </Screen>
  );
}
