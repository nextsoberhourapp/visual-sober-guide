import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PartyPopper, Compass, Sparkles, Home, Shuffle } from "lucide-react";
import celebrate from "@/assets/win.jpg";
import {
  ActionButton,
  LinkButton,
  Screen,
  SpeakButton,
  TopBar,
} from "@/components/visual";
import { logWin, loadWins, winTotals, timeOptions } from "@/lib/profile";
import { playCelebrationChime } from "@/lib/chime";
import { logMessageOutcome } from "@/lib/analytics.functions";

export const Route = createFileRoute("/win")({
  validateSearch: (search: Record<string, unknown>) => {
    const t = String(search["t"] ?? "").slice(0, 80);
    const s = String(search["s"] ?? "").slice(0, 40);
    return {
      m: (timeOptions as readonly number[]).includes(Number(search["m"]))
        ? Number(search["m"])
        : 15,
      ...(t ? { t } : {}),
      ...(s ? { s } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "You Did It — Another Hour Stayed Sober" },
      {
        name: "description",
        content:
          "A quick celebration for the moment you just got through sober, plus your running proof of protected hours.",
      },
      { property: "og:title", content: "You did it" },
      {
        property: "og:description",
        content: "You just protected this hour. Here's your proof.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Win,
});

const praise = [
  "That urge showed up and you outlasted it.",
  "You chose yourself for the whole stretch. That counts.",
  "Nothing dramatic. Just you, sober, all the way through.",
  "That's one more hour the old habit didn't get.",
  "You proved it to yourself again — you can do the next one too.",
];

const confetti = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 96,
  delay: (i % 7) * 0.18,
  drift: ((i % 5) - 2) * 28,
  size: 6 + (i % 4) * 3,
  tone: ["bg-primary", "bg-accent", "bg-foreground/70"][i % 3]!,
}));

function Win() {
  const { m, t, s } = Route.useSearch();
  const [totals, setTotals] = useState(() => winTotals([]));
  const line = useMemo(() => praise[Math.floor(Math.random() * praise.length)]!, []);

  // Log this finished moment once, then show the updated proof.
  useEffect(() => {
    const before = loadWins();
    const already = before.some((w) => Date.now() - w.at < 4000 && w.minutes === m);
    setTotals(winTotals(already ? before : logWin(m, t)));
  }, [m, t]);

  // One short celebration chime on arrival (silent when sound is off).
  useEffect(() => {
    playCelebrationChime();
  }, []);

  // Anonymous note that the timer for this message was finished.
  useEffect(() => {
    if (!s) return;
    void logMessageOutcome({ data: { sessionId: s, completed: true } }).catch(() => {});
  }, [s]);

  const noteAction = (nextAction: string) => {
    if (!s) return;
    void logMessageOutcome({ data: { sessionId: s, completed: true, nextAction } }).catch(
      () => {},
    );
  };


  const headline = t ? `You finished ${t.toLowerCase()}` : "You did it";
  const speak = `${headline}. You just stayed sober for ${m} minutes. ${line}`;

  return (
    <Screen>
      <TopBar title="You made it" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={celebrate}
          alt="Arms raised at sunrise after getting through the hour"
          loading="eager"
          decoding="async"
          className="h-72 w-full object-cover"
        />
        <div className="absolute inset-0 scrim-warm" />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {confetti.map((c, i) => (
            <span
              key={i}
              className={`absolute top-0 animate-confetti-fall rounded-[2px] ${c.tone}`}
              style={{
                left: `${c.left}%`,
                width: `${c.size}px`,
                height: `${c.size * 1.6}px`,
                animationDelay: `${c.delay}s`,
                ["--drift" as string]: `${c.drift}px`,
              }}
            />
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <span className="inline-flex animate-pop-in items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
            <PartyPopper className="size-3.5 text-accent" />
            {m} min protected
          </span>
          <h1 className="mt-2 animate-pop-in font-display text-3xl leading-tight font-semibold">
            {headline}
          </h1>
          <p
            className="mt-1 animate-rise-in text-sm text-muted-foreground"
            style={{ animationDelay: "120ms" }}
          >
            You just stayed sober for the last {m} minutes.
          </p>
        </div>
      </section>

      <p
        className="mx-5 mt-3 animate-rise-in rounded-2xl bg-surface p-4 text-sm"
        style={{ animationDelay: "180ms" }}
      >
        <span className="font-semibold">You did it. You protected this moment.</span>{" "}
        {line}
        <br />
        <span className="text-muted-foreground">
          That's one new thing. Ready for the next?
        </span>
      </p>

      <div className="mx-5 mt-3 flex items-center justify-between rounded-2xl bg-surface-2 p-4">
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums">
            {totals.minutes < 60
              ? `${totals.minutes} min`
              : `${totals.hours} ${totals.hours === 1 ? "hour" : "hours"}`}
          </p>
          <p className="text-xs text-muted-foreground">
            protected so far · {totals.count}{" "}
            {totals.count === 1 ? "moment" : "moments"}
          </p>
        </div>
        <Sparkles className="size-6 text-accent" />
      </div>

      <div className="mt-3 flex justify-end px-5">
        <SpeakButton text={speak} />
      </div>

      <div className="mt-4 grid gap-2.5 px-5">
        <LinkButton
          to="/pick"
          search={{ k: undefined }}
          icon={Compass}
          onClick={() => noteAction("keep_going")}
        >
          KEEP GOING
        </LinkButton>
        <LinkButton
          to="/moment"
          tone="warm"
          icon={Shuffle}
          onClick={() => noteAction("something_different")}
        >
          SOMETHING DIFFERENT
        </LinkButton>
        <LinkButton to="/" tone="quiet" icon={Home} onClick={() => noteAction("done")}>
          I'M GOOD FOR NOW
        </LinkButton>
      </div>


      <div className="px-5 pt-6">
        <ActionButton
          tone="quiet"
          icon={PartyPopper}
          onClick={() => {
            const text = `${totals.hours} hours protected, one hour at a time.`;
            if (typeof navigator !== "undefined" && navigator.share) {
              void navigator.share({ text });
            } else {
              navigator.clipboard?.writeText(text);
            }
          }}
        >
          Share this win
        </ActionButton>
      </div>
    </Screen>
  );
}
