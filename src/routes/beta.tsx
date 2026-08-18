import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BadgeCheck, ShieldAlert } from "lucide-react";

import { AppLogo, LinkButton, Screen } from "@/components/visual";
import { redeemTesterCode } from "@/lib/beta.functions";
import { saveBeta, clearBeta } from "@/lib/beta";

type Search = { code?: string | undefined };

export const Route = createFileRoute("/beta")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    code: typeof search["code"] === "string" ? search["code"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Next Sober Hour Beta Test — Tester Access" },
      {
        name: "description",
        content:
          "Private beta access for approved Next Sober Hour testers. Full app access, no payment.",
      },
      { property: "og:title", content: "Next Sober Hour Beta Test" },
      { property: "og:description", content: "You have full tester access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Beta,
});

const messages: Record<string, string> = {
  unknown: "This invite link isn't recognized.",
  removed: "This tester access has been turned off.",
  expired: "This tester access has expired.",
  paused: "Tester access is paused right now.",
  missing: "This link is missing its invite code.",
  error: "We couldn't check this link. Try again in a moment.",
};

function Beta() {
  const { code } = Route.useSearch();
  const [state, setState] = useState<"checking" | "ok" | "no">("checking");
  const [reason, setReason] = useState<string>("unknown");

  useEffect(() => {
    let alive = true;
    if (!code) {
      setReason("missing");
      setState("no");
      return;
    }
    redeemTesterCode({ data: { code } })
      .then((result) => {
        if (!alive) return;
        if (result.ok) {
          saveBeta({ code: result.code, label: result.label });
          setState("ok");
        } else {
          clearBeta();
          setReason(result.reason);
          setState("no");
        }
      })
      .catch(() => {
        if (!alive) return;
        setReason("error");
        setState("no");
      });
    return () => {
      alive = false;
    };
  }, [code]);

  return (
    <Screen>
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <AppLogo className="size-14" />

        <h1 className="mt-5 font-display text-2xl font-semibold uppercase tracking-wide">
          Next Sober Hour Beta Test
        </h1>

        {state === "checking" ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Checking your tester access… please wait.
          </p>
        ) : null}

        {state === "ok" ? (
          <>
            <div className="mt-5 flex items-center gap-2 rounded-full bg-surface px-4 py-2">
              <BadgeCheck className="size-4 text-accent" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Beta tester
              </span>
            </div>
            <p className="mt-4 text-base">You have full tester access.</p>
            <div className="mt-8 w-full">
              <LinkButton to="/" icon={BadgeCheck}>
                START TESTING
              </LinkButton>
            </div>
            <p className="pt-3 text-[11px] text-muted-foreground">
              No payment, no subscription. Nothing is charged.
            </p>
          </>
        ) : null}

        {state === "no" ? (
          <>
            <div className="mt-5 flex items-center gap-2 rounded-full bg-surface px-4 py-2">
              <ShieldAlert className="size-4 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wide">
                Not active
              </span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {messages[reason] ?? messages["unknown"]}
            </p>
            <div className="mt-8 w-full">
              <LinkButton to="/" tone="quiet">
                Go to the app
              </LinkButton>
            </div>
          </>
        ) : null}
      </div>
    </Screen>
  );
}
