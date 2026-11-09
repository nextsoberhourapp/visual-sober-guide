import { createFileRoute } from "@tanstack/react-router";
import { Eraser, FileText, Lock, Send, ShieldCheck } from "lucide-react";

import { LinkButton, MedicalDisclaimer, Screen, SectionTitle, TopBar } from "@/components/visual";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Your Privacy — Next Sober Hour" },
      {
        name: "description",
        content:
          "The short version: what stays on your phone, what is sent and when, and how to erase it.",
      },
      { property: "og:title", content: "Your Privacy — Next Sober Hour" },
      {
        property: "og:description",
        content: "Most details stay on your device. AI is off until you choose it.",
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
    title: "Saved on this phone",
    lines: [
      "Your name, photo, setup choices, triggers, faith choices, trusted contacts, saved spots and favorites",
      "If you turn AI on, copies of certain choices are sent for that one request",
    ],
  },
  {
    icon: Send,
    title: "What is sent, and when",
    lines: [
      "AI ideas and Guide: off until you choose \"Use AI ideas\". AI ideas send the choices that feature needs, which can include relevant saved setup choices, triggers, interests and whether faith matters to you. For Guide, up to the last 3 messages needed for context: your current message and, when applicable, your previous message and the previous Guide reply. The app tries to hide emails, phone numbers and saved contact names, but this isn't guaranteed.",
      "Find nearby: your exact location and search term go through our server and Lovable's Google Maps connector to Google Maps Platform. We don't store those coordinates in the app database.",
      "Listen: the words being read go to ElevenLabs to make speech. If Autoplay is on, some screens read aloud on their own, so that text goes to ElevenLabs without a tap. You can turn Autoplay off in the You tab.",
      "Google Play purchases: a purchase code goes to Google Play to confirm your Plus subscription.",
      "Timer: the message, activity, length, timing information and how it ended. No name, email or device ID. Removed by a daily cleanup after 30 days.",
      "Visitor analytics: to understand how the app is used and improve it, our host Lovable records visits and app usage such as pages viewed, traffic source, device type, country and visit length. Lovable describes this data as pseudonymous, not anonymous.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Never",
    lines: ["Ordinary users do not need an account.", "No ads or ad tracking", "We don't sell your information"],
  },
  {
    icon: Eraser,
    title: "Erase it anytime",
    lines: [
      "In the You tab, tap Delete everything on this device. It removes the information Next Sober Hour saved on this phone. It doesn't remove other apps' data or anything else on your phone. It also can't reach the short timer records on our server. A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup.",
    ],
  },
];

function Privacy() {
  return (
    <Screen>
      <TopBar title="Your privacy" />

      <p className="px-5 text-sm text-muted-foreground">
        Sobriety is private. Most of your details stay with you, on your phone.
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

      <div className="px-5 pt-5">
        <LinkButton to="/privacy-policy" tone="quiet" icon={FileText}>
          Read the full Privacy Policy
        </LinkButton>
      </div>

      <MedicalDisclaimer className="px-5 pt-6" />
    </Screen>
  );
}
