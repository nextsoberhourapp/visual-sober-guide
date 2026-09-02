import { createFileRoute } from "@tanstack/react-router";
import { Car, PhoneCall, MessageSquare, MapPin, DoorOpen } from "lucide-react";
import { loadProfile, smsHref } from "@/lib/profile";
import { shareText } from "@/lib/native";
import leave from "@/assets/leave.jpg";
import support from "@/assets/support.jpg";
import myself from "@/assets/myself.jpg";
import walkImg from "@/assets/walk.jpg";
import {
  ActionButton,
  ImageRow,
  LinkButton,
  Screen,
  SectionTitle,
  TopBar,
  IconTile,
} from "@/components/visual";

export const Route = createFileRoute("/leave")({
  head: () => ({
    meta: [
      { title: "I Need to Leave — Get Out Safely" },
      {
        name: "description",
        content:
          "One-tap exit help: safe ride, a trusted contact, a location share and a ready-made excuse.",
      },
      { property: "og:title", content: "I Need to Leave" },
      { property: "og:description", content: "Get out safely in one tap." },
    ],
  }),
  component: LeavePage,
});

function LeavePage() {
  return (
    <Screen>
      <TopBar title="I need to leave" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={leave}
          alt="Car door open on a quiet street at night"
          loading="lazy" decoding="async"
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
          <DoorOpen className="size-5 text-primary" />
          <p className="text-lg font-semibold">Leaving is a win.</p>
        </div>
      </section>

      <div className="mt-4 grid gap-2.5 px-5">
        <LinkButton to="/support" icon={Car}>
          Get a safe ride
        </LinkButton>
        <div className="grid grid-cols-2 gap-2.5">
          <LinkButton to="/support" tone="warm" icon={PhoneCall}>
            Call my person
          </LinkButton>
          <ActionButton
            tone="quiet"
            icon={MapPin}
            onClick={() => {
              const text = "I'm heading out — here's where I am.";
              const first = (loadProfile().contacts ?? []).find((c) => c.phone);
              void shareText({ title: "My location", text }).then((shared) => {
                if (shared) return;
                if (first) {
                  window.location.href = smsHref(first.phone, text);
                } else {
                  window.location.href = "sms:?&body=" + encodeURIComponent(text);
                }
              });
            }}
          >
            Share location
          </ActionButton>

        </div>
      </div>

      <SectionTitle>Say this and go</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {["Early start tomorrow.", "Need to get home.", "Not feeling great."].map(
          (t) => (
            <button
              key={t}
              onClick={() => navigator.clipboard?.writeText(t)}
              className="flex items-center justify-between rounded-2xl bg-surface p-4 text-left text-sm"
            >
              {t}
              <MessageSquare className="size-4 text-muted-foreground" />
            </button>
          ),
        )}
      </div>

      <SectionTitle>After you go</SectionTitle>
      <ImageRow
        items={[
          { image: support, title: "Call someone", caption: "5 min", to: "/support" },
          { image: walkImg, title: "Walk it off", caption: "10 min", to: "/pick", search: { k: "outside" } },
        ]}
      />

      <div className="grid grid-cols-3 gap-3 px-5 pt-6">
        <IconTile to="/support" icon={PhoneCall} label="Contacts" />
        <IconTile to="/hour" search={{ m: 15, a: "Leave the situation" }} icon={Car} label="Start hour" tone="warm" />
        <IconTile to="/blueprint" icon={MapPin} label="Exit plan" tone="plain" />
      </div>
    </Screen>
  );
}
