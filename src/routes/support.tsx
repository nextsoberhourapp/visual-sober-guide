import { createFileRoute } from "@tanstack/react-router";
import { Car, PhoneCall, MessageSquare, Share2, Users, LifeBuoy } from "lucide-react";
import support from "@/assets/support.jpg";
import leave from "@/assets/leave.jpg";
import story from "@/assets/story.jpg";
import faith from "@/assets/faith.jpg";
import {
  ActionButton,
  IconTile,
  LinkButton,
  ImageRow,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support — Rides, Contacts and Real Help" },
      {
        name: "description",
        content:
          "Call, text or share your location with a trusted contact, or book a safe ride in one tap.",
      },
      { property: "og:title", content: "Support" },
      { property: "og:description", content: "Help is one tap away." },
    ],
  }),
  component: Support,
});

function Support() {
  return (
    <Screen>
      <TopBar title="Support" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={support}
          alt="Two adults talking, one on the phone"
          loading="lazy"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          You don't have to do this alone.
        </p>
      </section>

      <div className="mt-4 grid grid-cols-4 gap-3 px-5">
        <IconTile to="/companion" icon={PhoneCall} label="Call" />
        <IconTile to="/companion" icon={MessageSquare} label="Text" tone="plain" />
        <IconTile to="/leave" icon={Car} label="Ride" tone="warm" />
        <IconTile to="/blueprint" icon={Share2} label="Share" tone="plain" />
      </div>

      <SectionTitle>Your people</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {[
          { name: "Jess", role: "Sister" },
          { name: "Coach Mike", role: "Sponsor" },
          { name: "Pastor Ruiz", role: "Faith" },
        ].map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              window.location.href = "tel:";
            }}
            className="flex w-full items-center gap-3 rounded-2xl bg-surface p-3 text-left"
          >
            <img
              src={story}
              alt=""
              loading="lazy"
              className="size-11 rounded-full object-cover"
            />
            <div className="flex-1">
              <p className="text-sm font-semibold">{p.name}</p>
              <p className="text-xs text-muted-foreground">{p.role}</p>
            </div>
            <span className="flex size-9 items-center justify-center rounded-full grad-calm text-primary-foreground">
              <PhoneCall className="size-4" />
            </span>
          </button>
        ))}
      </div>

      <SectionTitle>Get home safe</SectionTitle>
      <ImageRow
        items={[
          { image: leave, title: "Rideshare", caption: "2 min away", to: "/leave" },
          { image: support, title: "Call a friend", to: "/companion" },
          { image: faith, title: "Faith line", caption: "24/7", to: "/faith" },
        ]}
      />

      <div className="grid gap-2.5 px-5 pt-6">
        <ActionButton
          tone="warm"
          icon={Car}
          onClick={() => {
            window.location.href = "https://m.uber.com/looking";
          }}
        >
          Book a safe ride
        </ActionButton>
        <LinkButton to="/profile" tone="quiet" icon={Users}>
          Add a trusted contact
        </LinkButton>
        <ActionButton
          tone="quiet"
          icon={LifeBuoy}
          onClick={() => {
            window.location.href = "tel:988";
          }}
        >
          Crisis help line
        </ActionButton>
      </div>
    </Screen>
  );
}
