import { createFileRoute } from "@tanstack/react-router";

import { ActionButton, Screen, TopBar } from "@/components/visual";

export const Route = createFileRoute("/founding-supporter")({
  head: () => ({
    meta: [
      { title: "$10 Founding Supporter — Next Sober Hour" },
      {
        name: "description",
        content:
          "Become a $10 Founding Supporter and help build Next Sober Hour for the moment someone thinks, 'I want a drink right now. What do I do next?'",
      },
      { property: "og:title", content: "$10 Founding Supporter — Next Sober Hour" },
      {
        property: "og:description",
        content:
          "One-time $10. Help fund development, safety testing, beta testing, and launch.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FoundingSupporter,
});

function FoundingSupporter() {
  return (
    <Screen>
      <TopBar title="Founding Supporter" />

      <div className="flex flex-col gap-6 px-5 pt-4 pb-8">
        <h1 className="text-2xl font-semibold leading-tight">
          DON'T LOSE YOUR POWER FOR ONE TEMPTING HOUR.
        </h1>

        <p className="text-base leading-relaxed text-foreground">
          Help us build support for that exact moment.
        </p>

        <p className="text-base leading-relaxed text-foreground">
          Next Sober Hour is being built for the person thinking:
        </p>

        <p className="rounded-2xl bg-surface p-4 text-base leading-relaxed text-foreground">
          “I want a drink right now. What do I do next?”
        </p>

        <p className="text-lg font-semibold leading-relaxed">
          Become a $10 Founding Supporter.
        </p>

        <p className="text-base leading-relaxed text-foreground">
          Your one-time $10 helps fund:
        </p>

        <p className="text-base font-medium leading-relaxed text-foreground">
          Development • Safety Testing • Beta Testing • Launch
        </p>

        <div className="rounded-2xl bg-surface p-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Our first goal
          </p>
          <p className="mt-2 text-lg font-semibold leading-snug">
            1,000 Founding Supporters = $10,000 toward launching Next Sober Hour.
          </p>
        </div>

        <p className="text-base leading-relaxed text-foreground">
          $10. One time. Help build the next sober hour.
        </p>

        <ActionButton
          onClick={() =>
            (window.location.href = "https://buy.stripe.com/aFa00l9fC2Jg8xIdtH38400")
          }
          tone="calm"
        >
          BECOME A $10 FOUNDING SUPPORTER
        </ActionButton>

        <p className="pt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          This is not an investment or charitable donation. Supporters receive no equity,
          ownership, profit-sharing, or financial return.
        </p>
      </div>
    </Screen>
  );
}
