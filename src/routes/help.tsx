import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Screen, TopBar } from "@/components/visual";
import { showWelcomeAgain } from "@/components/WelcomeSheet";
import { helpContact, helpFaqs, helpSections } from "@/lib/help-copy";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help · Next Sober Hour" },
      { name: "description", content: "How to use Now, Do, Support and You in Next Sober Hour." },
      { property: "og:title", content: "Help · Next Sober Hour" },
      { property: "og:description", content: "How to use Now, Do, Support and You." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Help,
});

function Help() {
  const navigate = useNavigate();
  return (
    <Screen>
      <TopBar title="Help" />
      <div className="space-y-6 px-5">
        <section className="rounded-2xl bg-surface p-4">
          <p className="font-semibold">This page is for app questions.</p>
          <p className="pt-1 text-sm text-muted-foreground">
            Need a person, a ride or crisis help? Use Support. For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.).
          </p>
          <Link
            to="/support"
            className="mt-3 flex min-h-12 items-center justify-center rounded-full grad-calm font-semibold text-primary-foreground"
          >
            Go to Support
          </Link>
        </section>

        <section>
          <h2 className="pb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            How to use Next Sober Hour
          </h2>
          <div className="space-y-2">
            {helpSections.map((s) => (
              <details key={s.title} className="rounded-2xl bg-surface p-4">
                <summary className="min-h-8 cursor-pointer font-semibold">{s.title}</summary>
                <ol className="list-decimal space-y-1 pt-2 pl-5 text-sm text-muted-foreground">
                  {s.steps.map((st) => (
                    <li key={st}>{st}</li>
                  ))}
                </ol>
              </details>
            ))}
          </div>
        </section>

        <section>
          <h2 className="pb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Frequently asked questions
          </h2>
          <div className="space-y-2">
            {helpFaqs.map((f) => (
              <details key={f.q} className="rounded-2xl bg-surface p-4">
                <summary className="min-h-8 cursor-pointer font-semibold">{f.q}</summary>
                <p className="pt-2 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-surface p-4">
          <h2 className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Email a technical question
          </h2>
          <p className="pt-2 font-semibold">{helpContact.email}</p>
          <p className="pt-1 text-sm text-muted-foreground">{helpContact.note}</p>
        </section>

        <button
          type="button"
          onClick={() => {
            showWelcomeAgain();
            void navigate({ to: "/" });
          }}
          className="min-h-12 w-full rounded-full bg-surface-2 px-5 font-semibold"
        >
          Show the Welcome again
        </button>
      </div>
    </Screen>
  );
}
