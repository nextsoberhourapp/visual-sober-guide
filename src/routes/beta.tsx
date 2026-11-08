import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BadgeCheck, ShieldAlert } from "lucide-react";

import { ActionButton, AppLogo, LinkButton, Screen } from "@/components/visual";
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
  unknown: "This tester code isn't recognized.",
  removed: "This tester access has been turned off.",
  expired: "This tester access has expired.",
  paused: "Tester access is paused right now.",
  error: "We couldn't check this code. Try again in a moment.",
};

function Beta() {
  const { code: linkCode } = Route.useSearch();
  const navigate = useNavigate();
  const [state, setState] = useState<"enter" | "checking" | "ok" | "no">(
    linkCode ? "checking" : "enter",
  );
  const [reason, setReason] = useState<string>("unknown");
  const [typed, setTyped] = useState("");
  // The code being checked (held in memory only) and a counter so a retry re-checks.
  const [pending, setPending] = useState<{
    code: string;
    attempt: number;
    fromLink: boolean;
  } | null>(null);

  // Older invite links carry ?code=. Keep the code in memory and remove it from the
  // address right away. (The first page load was already recorded with the full
  // address by hosting logs; cleaning cannot undo that.)
  useEffect(() => {
    if (!linkCode) return;
    setPending((p) => ({ code: linkCode, attempt: (p?.attempt ?? 0) + 1, fromLink: true }));
    void navigate({ to: "/beta", search: {}, replace: true });
  }, [linkCode, navigate]);

  const submit = () => {
    const code = typed.trim();
    if (!code) return;
    setPending((p) => ({ code, attempt: (p?.attempt ?? 0) + 1, fromLink: false }));
  };

  // The code is sent only in the request body, never in a web address.
  useEffect(() => {
    if (!pending) return;
    let alive = true;
    const { code, fromLink } = pending;
    setState("checking");
    redeemTesterCode({ data: { code } })
      .then((result) => {
        if (!alive) return;
        if (result.ok) {
          saveBeta({ code: result.code, label: result.label });
          setState("ok");
        } else {
          // Same as before for invite links; a mistyped code never removes existing access.
          if (fromLink) clearBeta();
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
  }, [pending]);

  const codeForm = (
    <div className="mt-6 w-full space-y-3 text-left">
      <label className="block text-sm font-semibold" htmlFor="tester-code">
        Tester code
      </label>
      <input
        id="tester-code"
        value={typed}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
        className="w-full rounded-xl bg-surface px-4 py-3 text-base outline-none"
      />
      <ActionButton icon={BadgeCheck} onClick={submit}>
        CHECK MY CODE
      </ActionButton>
    </div>
  );

  return (
    <Screen>
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <AppLogo className="size-14" />

        <h1 className="mt-5 font-display text-2xl font-semibold uppercase tracking-wide">
          Next Sober Hour Beta Test
        </h1>

        {state === "enter" ? (
          <>
            <p className="mt-4 text-sm text-muted-foreground">
              Enter the tester code you were given.
            </p>
            {codeForm}
          </>
        ) : null}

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
            {codeForm}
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
