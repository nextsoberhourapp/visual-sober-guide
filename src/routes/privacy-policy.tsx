import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, Eraser, Lock, RefreshCw, Send, ShieldCheck, Users } from "lucide-react";

import { MedicalDisclaimer, Screen, SectionTitle, TopBar } from "@/components/visual";

const URL = "https://visual-sober-guide.lovable.app/privacy-policy";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Next Sober Hour" },
      {
        name: "description",
        content:
          "How Next Sober Hour handles your information: what stays on your phone, what leaves it, and how to erase it all.",
      },
      { property: "og:title", content: "Privacy Policy — Next Sober Hour" },
      {
        property: "og:description",
        content: "Your details stay on your device. No account, no tracking, nothing sold.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: PrivacyPolicy,
});

const LAST_UPDATED = "August 26, 2026";

const sections = [
  {
    icon: Lock,
    title: "Stays on this phone",
    lines: [
      "Your name and photo",
      "Your triggers, mood, faith and setup choices",
      "Trusted contacts and their numbers",
      "Saved spots, drink favorites, notes and stories",
      "Hours you protected and activities you finished",
      "This information is stored in your device's own app storage. We do not hold a copy.",
    ],
  },
  {
    icon: Send,
    title: "Leaves the phone only when you tap",
    lines: [
      "Activity ideas: your short choices (time, energy, alone or with people) are sent to our AI provider to write suggestions. Never your name, photo or contacts.",
      "Find nearby: your approximate location is used for that one search and is not saved.",
      "Listen: the words on the card are sent so they can be read aloud.",
      "Call, Text or Share: handled by your own phone, using your phone's apps.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Never collected",
    lines: [
      "No account and no password",
      "No advertising and no ad tracking",
      "No selling or renting of your information to anyone",
      "We keep only anonymous counts of which screens are used, so we can fix what is broken. These counts are not tied to you.",
    ],
  },
  {
    icon: CreditCard,
    title: "Payments",
    lines: [
      "The $10 Founding Supporter contribution is handled on Stripe's own secure page.",
      "Card numbers and billing details never reach this app and are never stored by us.",
      "Stripe handles that payment under its own privacy policy.",
    ],
  },
  {
    icon: Eraser,
    title: "Erase everything, anytime",
    lines: [
      "Go to the You tab and tap Delete everything on this device.",
      "One confirm tap and the app starts clean again.",
      "Because your details live on your phone, deleting the app also removes them.",
    ],
  },
  {
    icon: Users,
    title: "Children",
    lines: [
      "Next Sober Hour is not intended for anyone under 13, and we do not knowingly collect information from children.",
    ],
  },
  {
    icon: RefreshCw,
    title: "Changes to this policy",
    lines: [
      "If how we handle information changes, this page is updated and the date below changes with it.",
      `Last updated: ${LAST_UPDATED}`,
    ],
  },
];

function PrivacyPolicy() {
  return (
    <Screen>
      <TopBar title="Privacy Policy" />

      <p className="px-5 text-sm leading-relaxed text-muted-foreground">
        Sobriety is private. Next Sober Hour is built so your details stay with you, on your phone.
      </p>

      <SectionTitle>What we do with your info</SectionTitle>
      <div className="grid gap-3 px-5">
        {sections.map(({ icon: Icon, title, lines }) => (
          <section key={title} className="rounded-2xl bg-surface p-4">
            <div className="flex items-center gap-2">
              <Icon className="size-4 shrink-0 text-primary" />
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

      <p className="px-5 pt-4 text-xs leading-relaxed text-muted-foreground">
        Questions about privacy? Send them through the Support page in the app and we will answer.
      </p>

      <MedicalDisclaimer className="px-5 pt-6" />
    </Screen>
  );
}
