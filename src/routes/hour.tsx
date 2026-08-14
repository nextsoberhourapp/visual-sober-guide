import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Mic, MessageCircle, Bell, Wind, Sparkles } from "lucide-react";
import companion from "@/assets/companion.jpg";
import stay from "@/assets/stay.jpg";
import mocktails from "@/assets/mocktails.jpg";
import activities from "@/assets/activities.jpg";
import faith from "@/assets/faith.jpg";
import {
  ImageRow,
  LinkButton,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";
import { timeOptions } from "@/lib/profile";

export const Route = createFileRoute("/hour")({
  validateSearch: (search: Record<string, unknown>) => ({
    m: (timeOptions as readonly number[]).includes(Number(search["m"]))
      ? Number(search["m"])
      : 60,
  }),
  head: () => ({
    meta: [
      { title: "Your Sober Hour — Stay Steady Right Now" },
      {
        name: "description",
        content:
          "A guided countdown with breathing, voice support and an AI sober companion for the next 15 to 60 minutes.",
      },
      { property: "og:title", content: "Your Sober Hour" },
      { property: "og:description", content: "Breathe, talk, ride it out." },
    ],
  }),
  component: Hour,
});

function Hour() {
  const { m } = Route.useSearch();
  const navigate = useNavigate();
  // Elapsed time is kept when the user changes the length, so progress is never lost.
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const total = m * 60;
  const left = Math.max(0, total - elapsed);
  const pct = Math.min(1, elapsed / total);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <Screen>
      <TopBar title="Your hour" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={stay}
          alt="A calm moment by a window"
          loading="lazy"
          className="h-64 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="absolute size-40 rounded-full grad-calm blur-2xl animate-breathe" />
          <p className="relative font-display text-5xl font-semibold tabular-nums">
            {mm}:{ss}
          </p>
          <p className="relative mt-1 text-xs text-muted-foreground">
            You're {Math.round(pct * 100)}% through
          </p>
        </div>
      </section>

      <div className="pt-4">
        <VoiceBar text="Breathe in for four. Out for six. This hour passes with you sober." />
      </div>

      <div className="mt-4 px-5">
        <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full grad-calm transition-all duration-1000"
            style={{ width: `${pct * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-4 px-5">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Change time
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {timeOptions.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() =>
                navigate({ to: "/hour", search: { m: t }, replace: true })
              }
              className={
                t === m
                  ? "rounded-full grad-calm px-4 py-2 text-xs font-semibold text-primary-foreground"
                  : "rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-foreground"
              }
            >
              {t} min
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-2.5 px-5">
        <LinkButton to="/pick" search={{ k: "quiet" }} icon={Wind}>
          Breathe with me
        </LinkButton>
        <div className="grid grid-cols-2 gap-2.5">
          <LinkButton to="/companion" tone="warm" icon={Mic}>
            Voice support
          </LinkButton>
          <LinkButton to="/profile" tone="quiet" icon={Bell}>
            Remind me later
          </LinkButton>
        </div>
      </div>

      <SectionTitle>Talk it out</SectionTitle>
      <Link
        to="/companion"
        className="relative mx-5 flex items-center gap-4 overflow-hidden rounded-2xl bg-surface p-4"
      >
        <img
          src={companion}
          alt="Sober companion"
          loading="lazy"
          className="size-14 rounded-full object-cover"
        />
        <div className="flex-1">
          <p className="text-sm font-semibold">AI sober companion</p>
          <p className="text-xs text-muted-foreground">Type or talk. No judgment.</p>
        </div>
        <MessageCircle className="size-5 text-primary" />
      </Link>

      <SectionTitle>
        Instead of a drink
        <span className="sr-only">suggestions</span>
      </SectionTitle>
      <ImageRow
        items={[
          {
            image: mocktails,
            title: "Cold, fizzy, fast",
            caption: "2 min",
            to: "/pick",
            search: { k: "drink" },
          },
          {
            image: activities,
            title: "Step outside",
            caption: "10 min",
            to: "/pick",
            search: { k: "outside" },
          },
          {
            image: faith,
            title: "Sit quiet",
            caption: "5 min",
            to: "/pick",
            search: { k: "quiet" },
          },
        ]}
      />

      <div className="px-5 pt-6">
        <Link
          to="/progress"
          className="flex items-center justify-between rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          I made it — log this hour
          <Sparkles className="size-5 text-accent" />
        </Link>
      </div>
    </Screen>
  );
}
