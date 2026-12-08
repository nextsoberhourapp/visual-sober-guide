import { createFileRoute } from "@tanstack/react-router";
import { Bot, Crown, HeartHandshake, Mail, ShieldAlert, Smartphone } from "lucide-react";

import { MedicalDisclaimer, Screen, SectionTitle, TopBar } from "@/components/visual";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Use — Next Sober Hour" },
      {
        name: "description",
        content:
          "Plain-language terms for using Next Sober Hour: what it is, what it is not, subscriptions, AI content, and your data.",
      },
      { property: "og:title", content: "Terms of Use — Next Sober Hour" },
      {
        property: "og:description",
        content: "What this app is, what it is not, and how the subscription works.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/terms" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: Terms,
});

const blocks = [
  {
    icon: HeartHandshake,
    title: "What this app is",
    lines: [
      "Ideas and support for your next hour without alcohol.",
      "Made by the app owner, for adults 18+.",
      "Use it as much or as little as you want.",
    ],
  },
  {
    icon: ShieldAlert,
    title: "What it is not",
    lines: [
      "Not medical care, therapy, treatment, or a crisis service.",
      "Not a replacement for AA, a doctor, a counselor, or 911.",
      "It does not diagnose anything or track your sobriety for you.",
    ],
  },
  {
    icon: Smartphone,
    title: "Your part",
    lines: [
      "You choose the activity and you decide what is safe for you.",
      "Go at your own pace, and skip anything that does not fit.",
      "Follow the law and stay safe when an idea takes you outside.",
    ],
  },
  {
    icon: Crown,
    title: "Subscription",
    lines: [
      "Monthly plan: no free trial. Yearly plan: eligible new subscribers may get 7 days free. The store shows your actual offer at checkout.",
      "Billing is handled by the store you subscribed through: Google Play or Apple.",
      "Manage or cancel anytime with the Manage or cancel subscription button on the You and Plus pages, or directly in your Google Play or Apple account. No purchase or support contact is needed.",
      "After you cancel, access generally continues until the end of the period you already paid for.",
      "Approved beta testers get full access at no charge.",
    ],
  },
  {
    icon: Bot,
    title: "AI suggestions and chat",
    lines: [
      "Activity ideas and chat replies are generated and can be wrong.",
      "Use your own judgement before acting on any suggestion.",
      "The AI is never a therapist, doctor, or emergency responder.",
    ],
  },
  {
    icon: Mail,
    title: "Your content and contact",
    lines: [
      "Stories, notes and contacts stay on your device and you can erase them anytime.",
      "Questions? Email hello@nextsoberhourapp.com.",
      "These terms may change; the latest version lives on this screen.",
    ],
  },
];

function Terms() {
  return (
    <Screen>
      <TopBar title="Terms of use" />

      <p className="px-5 text-sm text-muted-foreground">
        Short and plain. By using Next Sober Hour you agree to these.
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

      <MedicalDisclaimer className="px-5 pt-6" />
    </Screen>
  );
}
