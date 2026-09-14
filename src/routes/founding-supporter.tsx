import { createFileRoute } from "@tanstack/react-router";

import { ActionButton, Screen, TopBar } from "@/components/visual";
import { isNativeIOS } from "@/lib/native";

export const Route = createFileRoute("/founding-supporter")({
  validateSearch: (search: Record<string, unknown>) => ({
    thanks: search["thanks"] === "1" || search["thanks"] === 1 ? "1" : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Founding Supporter — Next Sober Hour" },
      {
        name: "description",
        content:
          "Become a $10 Founding Supporter and help build Next Sober Hour for the person thinking: I want a drink right now. What do I do next?",
      },
      { property: "og:title", content: "Founding Supporter — Next Sober Hour" },
      {
        property: "og:description",
        content: "$10. One time. Help build the next sober hour.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FoundingSupporter,
});

function FoundingSupporter() {
  const { thanks } = Route.useSearch();

  return (
    <Screen>
      <TopBar title="Founding Supporter" />

      <div className="flex flex-col gap-6 px-5 pt-4 pb-8">
        <h1 className="text-2xl font-semibold leading-tight">
          DON'T LOSE YOUR POWER FOR ONE TEMPTING HOUR.
        </h1>

        <p className="text-base leading-relaxed text-foreground">
          Help us build support for the moment someone needs it most.
        </p>

        <p className="text-base leading-relaxed text-foreground">
          Next Sober Hour is being built for the person thinking:
        </p>

        <p className="rounded-2xl bg-surface p-4 text-base leading-relaxed text-foreground">
          “I want a drink right now. What do I do next?”
        </p>

        <p className="text-base leading-relaxed text-foreground">
          You can help us bring this idea to more people.
        </p>

        <p className="text-lg font-semibold leading-relaxed">
          Become a $10 Founding Supporter
        </p>

        <p className="text-base leading-relaxed text-foreground">
          Your one-time $10 contribution helps support:
        </p>

        <p className="text-base font-medium leading-relaxed text-foreground">
          App Development • Safety Testing • Beta Testing • Launch
        </p>

        <div className="rounded-2xl bg-surface p-5">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Our first goal
          </p>
          <p className="mt-2 text-lg font-semibold leading-snug">
            1,000 Founding Supporters = $10,000 toward building and launching Next Sober
            Hour.
          </p>
        </div>

        <p className="text-base leading-relaxed text-foreground">
          Every supporter helps move the app one step closer to the person who may need it
          during one difficult hour.
        </p>

        <p className="text-base leading-relaxed text-foreground">
          $10. One time. Help build the next sober hour.
        </p>

        {thanks ? (
          <div className="rounded-2xl bg-surface p-5">
            <p className="text-base leading-relaxed font-medium text-foreground">
              You’re officially a Next Sober Hour Founding Supporter. Thank you for
              helping us build the next sober hour. Don’t lose your power for one tempting
              hour.
            </p>
          </div>
        ) : isNativeIOS() ? null : (
          <ActionButton
            onClick={() =>
              (window.location.href = "https://buy.stripe.com/aFa00l9fC2Jg8xIdtH38400")
            }
            tone="calm"
          >
            BECOME A $10 FOUNDING SUPPORTER
          </ActionButton>
        )}

        <p className="pt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          This is not an investment or charitable donation. Supporters receive no equity,
          ownership, profit-sharing, or financial return.
        </p>
      </div>
    </Screen>
  );
}
