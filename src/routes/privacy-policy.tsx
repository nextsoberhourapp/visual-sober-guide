import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  CreditCard,
  Eraser,
  Globe,
  Lock,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
  Volume2,
} from "lucide-react";

import { MedicalDisclaimer, Screen, SectionTitle, TopBar } from "@/components/visual";

const URL = "https://www.nextsoberhourapp.com/privacy-policy";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Next Sober Hour" },
      {
        name: "description",
        content:
          "What Next Sober Hour keeps on your phone, what it sends and to whom, how long timer records are kept, and how to erase your data.",
      },
      { property: "og:title", content: "Privacy Policy — Next Sober Hour" },
      {
        property: "og:description",
        content:
          "Most details stay on your phone. AI is off until you choose it. No account required, no ads, nothing sold.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: PrivacyPolicy,
});

const LAST_UPDATED = "November 16, 2026";

const sections = [
  {
    icon: Lock,
    title: "Saved on this phone",
    lines: [
      "Saved copies of your name, photo, setup choices, triggers, interests, faith choices, trusted contacts, saved spots, favorites, wins and your AI choice are kept in the app's storage on your device. We do not hold a copy.",
      "If you turn AI on and use an AI feature, copies of certain selected choices are sent for that one request (see AI ideas and Guide).",
      "Trusted contacts stay on the phone. The app uses them there to start a call or text when you tap one, and uses their saved names to try to hide them from Guide text before it is sent. The contact list itself is not sent to AI.",
    ],
  },
  {
    icon: Sparkles,
    title: "AI ideas and Guide",
    lines: [
      'AI is off until you choose "Use AI ideas". You can turn it off anytime in You.',
      "When AI is on, AI idea requests send the choices that feature needs. These can include choices you make on that screen (for example time, place or urge level), your relevant saved setup choices (such as energy, budget, saved triggers and interests), and whether faith or spirituality matters to you. Specific faith details, such as your tradition, what you want from a reading and your reading style, are sent only for Faith readings. For Guide, the app sends up to the last 3 messages needed for context: your current message and, when applicable, your previous message and the previous Guide reply.",
      "We do not attach your saved name, photo or trusted-contact list to an AI request.",
      "Before Guide text is sent, the app tries to replace standard email addresses, phone numbers and names saved as trusted contacts. This lowers risk but is not a guarantee: other names, nicknames, misspellings or identifying details you type may remain. Avoid typing anything you don't want processed by the AI service.",
      "These requests are processed by Lovable (Lovable AI Gateway) and the AI model provider it uses, under their applicable terms and privacy practices.",
    ],
  },
  {
    icon: Volume2,
    title: "Listen (read aloud)",
    lines: [
      "When you tap Listen, the text being read is sent through our server to ElevenLabs to make speech.",
      "If Autoplay is on, some screens read text aloud on their own, so that text is sent to ElevenLabs without tapping Listen. You can turn Autoplay off in the You tab.",
      "We send the audio with no-store and no-cache instructions to prevent persistent caching. The app may keep a temporary replay copy in memory while it remains open.",
      "ElevenLabs may keep or log requests under its service settings and terms.",
    ],
  },
  {
    icon: MapPin,
    title: "Find nearby",
    lines: [
      "Only after you tap a button to use your location, your exact latitude and longitude and the search term are sent through our server and Lovable's Google Maps connector to Google Maps Platform.",
      "We do not store those coordinates in our database.",
      "Google may process or log requests under its terms.",
    ],
  },
  {
    icon: Timer,
    title: "Timer records",
    lines: [
      "When a timer runs, our server records the message shown, the activity name, the timer length, when the timer record was created (when the message was shown) and, if it was completed, when it finished, whether it finished and the next step chosen.",
      "These records do not contain a name, email address, account ID or device ID. Each timer gets a new random session ID that is not reused.",
      "Because of what this app is for, these records may be recovery-related by context.",
      "A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup.",
      "Hosting request logs are separate from these timer records and are not removed by this cleanup (see Fonts and hosting).",
    ],
  },
  {
    icon: CreditCard,
    title: "Payments",
    lines: [
      "Android Plus subscriptions are handled by Google Play and checked through our server using the purchase token.",
      "The Founding Supporter contribution is handled by Stripe. The app never receives your full card number.",
      "If in-app purchases are offered through Apple's App Store, Apple processes those purchases.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Accounts, ads and selling",
    lines: [
      "Next Sober Hour does not require ordinary users to create an account.",
      "There are no ads in the app and no ad tracking.",
      "We do not sell your information.",
    ],
  },
  {
    icon: Globe,
    title: "Fonts and hosting",
    lines: [
      "The app currently loads Sora and Manrope from Google Fonts at runtime. When those font files are requested, Google receives normal network information such as your IP address.",
      "Our hosting and database provider, Lovable Cloud, keeps a log of each request to the app, including the full web address requested, the request type, the IP address it came from, the result and timing of the request, and an approximate location (country and city) based on that IP address. Lovable says these logs do not capture request bodies or request/response headers. The logs are used to operate and secure the hosting and are not used for advertising or tracking. Lovable does not publish how long it keeps them.",
    ],
  },
  {
    icon: BarChart3,
    title: "Visitor analytics",
    lines: [
      "To understand how the app is used and improve it, our hosting provider Lovable runs visitor analytics on the published app. It reports visits, page views, where visitors came from, device type (such as mobile or desktop), country, average visit length and how often a visit views only one page.",
      "It captures the full web address of each page viewed. In this version of the app, some timer page addresses can include the activity name or that timer's random ID.",
      "Each visit has its own identifier, and visits are not linked to an app account. Lovable describes this data as pseudonymous, not anonymous.",
      "Visitor analytics is separate from the hosting request logs described above. Lovable does not publish how IP addresses are handled within visitor analytics or how long this data is kept, and it does not provide an individual visitor opt-out.",
    ],
  },
  {
    icon: Eraser,
    title: "Erase your data",
    lines: [
      "In the You tab, tap Delete everything on this device. It removes the information Next Sober Hour saved on this phone, including your AI choice. It doesn't remove other apps' data or anything else on your phone.",
      "It does not immediately remove server timer records. A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup.",
    ],
  },
  {
    icon: Users,
    title: "Age",
    lines: ["Next Sober Hour is for adults 18 and over."],
  },
  {
    icon: Mail,
    title: "Contact",
    lines: ["Privacy questions: hello@nextsoberhourapp.com"],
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
        Sobriety is private. Most of your details stay on your phone. This page explains what leaves
        it, where it goes and, where known, how long it is kept.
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

      <MedicalDisclaimer className="px-5 pt-6" />
    </Screen>
  );
}
