import { createFileRoute } from "@tanstack/react-router";
import { Eraser, Lock, Send, ShieldCheck } from "lucide-react";

import { Screen, SectionTitle, TopBar } from "@/components/visual";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Your Privacy — Next Sober Hour" },
      {
        name: "description",
        content:
          "What stays on your phone, what leaves it, and how to erase everything in one tap.",
      },
      { property: "og:title", content: "Your Privacy" },
      {
        property: "og:description",
        content: "Your sobriety details stay on your device. No account, no tracking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

const blocks = [
  {
    icon: Lock,
    title: "Stays on this phone",
    lines: [
      "Your name and photo",
      "Your triggers, mood, faith and setup choices",
      "Trusted contacts and their numbers",
      "Saved spots, drink favorites and stories",
    ],
  },
  {
    icon: Send,
    title: "Leaves the phone only when you tap",
    lines: [
      "Activity ideas: your short choices (time, energy, alone or with people). Never your name, photo or contacts.",
      "Find nearby: your location for that one search. It is not saved.",
      "Listen: the words on the card, so they can be read aloud.",
      "Call, Text or Share: handled by your own phone.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Never collected",
    lines: [
      "No account and no password",
      "No tracking or advertising",
      "Nothing sold or shared with anyone",
    ],
  },
  {
    icon: Eraser,
    title: "Erase it anytime",
    lines: [
      "Go to the You tab and tap Delete everything on this device.",
      "One confirm tap and the app starts clean again.",
    ],
  },
];

function Privacy() {
  return (
    <Screen>
      <TopBar title="Your privacy" />

      <p className="px-5 text-sm text-muted-foreground">
        Sobriety is private. This app is built so your details stay with you.
      </p>

      <SectionTitle>The short version</SectionTitle>
      <div className="grid gap-3 px-5">
        {blocks.map(({ icon: Icon, title, lines }) => (
          <section key={title} className="rounded-2xl bg-surface p-4">
            <div className="flex items-center gap-2">
              <Icon className="size-4 text-primary" />
              <h2 className="text-sm font-semibold">{title}</h2>
            </div>
            <ul className="mt-2 grid gap-1.5">
              {lines.map((l) => (
                <li key={l} className="text-xs leading-relaxed text-muted-foreground">
                  {l}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="px-5 pt-6 pb-2 text-xs text-muted-foreground">
        Next Sober Hour supports your next hour. It is not medical care, therapy or a
        crisis service. In an emergency, call your local emergency number.
      </p>
    </Screen>
  );
}
