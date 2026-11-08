import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Car, PhoneCall, MessageSquare, Share2, Users, LifeBuoy, MapPin, Video } from "lucide-react";
import { defaultProfile, loadProfile, smsHref, telHref, type Contact } from "@/lib/profile";
import { shareText } from "@/lib/native";
import { isMeetingsState, meetingsState } from "@/lib/nav-state";

import support from "@/assets/support.jpg";
import leave from "@/assets/leave.jpg";
import rideImg from "@/assets/ride.jpg";
import avatar1 from "@/assets/avatar1.jpg";
import avatar2 from "@/assets/avatar2.jpg";
import avatar3 from "@/assets/avatar3.jpg";
import faith from "@/assets/faith.jpg";

const avatars = [avatar1, avatar2, avatar3];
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
  validateSearch: (
    search: Record<string, unknown>,
  ): { to?: "meetings" } =>
    search["to"] === "meetings" ? { to: "meetings" } : {},
  head: () => ({
    meta: [
      { title: "Support — Rides, Contacts and Real Help" },
      {
        name: "description",
        content:
          "One tap to your person, your ride, or a meeting. Right now.",
      },
      { property: "og:title", content: "Support" },
      { property: "og:description", content: "Help is one tap away." },
    ],
  }),
  component: Support,
});

function Support() {
  const { to } = Route.useSearch();
  const navigate = useNavigate();
  // "meetings" travels in history state, not in the web address.
  const meetingsInState = useRouterState({ select: (s) => isMeetingsState(s.location.state) });
  // Read after load: history state is not available to the server render.
  const [meetingsView, setMeetingsView] = useState(false);
  useEffect(() => {
    setMeetingsView(to === "meetings" || meetingsInState);
  }, [to, meetingsInState]);
  // An old link may still carry ?to=meetings: keep the view, clean the address.
  useEffect(() => {
    if (to !== "meetings") return;
    void navigate({ to: "/support", search: {}, state: meetingsState(), replace: true });
  }, [to, navigate]);
  const meetingsRef = useRef<HTMLDivElement | null>(null);
  const [contacts, setContacts] = useState<Contact[]>(defaultProfile.contacts);
  useEffect(() => setContacts(loadProfile().contacts ?? []), []);

  useEffect(() => {
    if (!meetingsView) return;
    let tries = 0;
    const tick = () => {
      const el = meetingsRef.current;
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (tries++ < 20) window.setTimeout(tick, 100);
    };
    const id = window.setTimeout(tick, 400);
    return () => window.clearTimeout(id);
  }, [meetingsView]);

  return (
    <Screen>
      <TopBar title="Support" help />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={support}
          alt="Two adults talking, one on the phone"
          loading="lazy" decoding="async"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Your person is one tap away.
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
        {contacts.length === 0 ? (
          <Link
            to="/profile"
            className="flex min-h-12 items-center justify-center rounded-2xl bg-surface-2 text-sm font-semibold"
          >
            Add my person
          </Link>
        ) : null}
        {contacts.map((p, i) => (
          <div
            key={p.id}
            className="flex w-full items-center gap-3 rounded-2xl bg-surface p-3 text-left"
          >
            <img
              src={avatars[i % avatars.length]}
              alt=""
              loading="lazy" decoding="async"
              className="size-11 rounded-full object-cover"
            />

            <div className="flex-1">
              <p className="text-sm font-semibold">{p.name || "Unnamed"}</p>
              <p className="text-xs text-muted-foreground">
                {p.phone ? `${p.role} · ${p.phone}` : `${p.role} · add a number`}
              </p>
            </div>
            {p.phone ? (
              <div className="flex items-center gap-2">
                <a
                  href={smsHref(p.phone, "Hey — I'm white-knuckling it right now. Can you talk?")}
                  aria-label={`Text ${p.name}`}
                  className="flex size-11 items-center justify-center rounded-full bg-surface-2 text-foreground"
                >
                  <MessageSquare className="size-5" />
                </a>
                <a
                  href={telHref(p.phone)}
                  aria-label={`Call ${p.name}`}
                  className="flex size-11 items-center justify-center rounded-full grad-calm text-primary-foreground"
                >
                  <PhoneCall className="size-5" />
                </a>
              </div>

            ) : (
              <Link
                to="/profile"
                className="flex min-h-11 items-center rounded-full bg-surface-2 px-3 text-sm font-semibold"
              >
                Add number
              </Link>
            )}

          </div>
        ))}
      </div>

      <div className="px-5 pt-3">
        <ActionButton
          tone="quiet"
          icon={Share2}
          onClick={() => {
            const first = contacts.find((c) => c.phone);
            const text = "I'm heading out — checking in so you know where I am.";
            void shareText({ title: "Checking in", text }).then((shared) => {
              if (shared) return;
              if (first) {
                window.location.href = smsHref(first.phone, text);
              } else {
                window.location.href = "/profile";
              }
            });
          }}
        >
          Share where I am
        </ActionButton>
      </div>

      {meetingsView ? (
      <div ref={meetingsRef} className="scroll-mt-24">
        <SectionTitle>Meetings near you</SectionTitle>
        <div className="grid gap-2.5 px-5">
          <Link
            to="/nearby"
            state={meetingsState()}
            className="flex items-center gap-3 rounded-2xl bg-surface p-3"
          >
            <img
              src={support}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-14 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">In person, close by</p>
              <p className="text-xs text-muted-foreground">Real rooms on the map</p>
            </div>
            <MapPin className="size-4 shrink-0 text-primary" />
          </Link>

          <a
            href="https://aa-intergroup.org/meetings"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl bg-surface p-3"
          >
            <img
              src={faith}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-14 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Online right now</p>
              <p className="text-xs text-muted-foreground">Join from where you are</p>
            </div>
            <Video className="size-4 shrink-0 text-primary" />
          </a>

          <a
            href="https://virtual-na.org/meetings/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-2xl bg-surface p-3"
          >
            <img
              src={leave}
              alt=""
              loading="lazy"
              decoding="async"
              className="size-14 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Phone meeting</p>
              <p className="text-xs text-muted-foreground">Voice only, no camera</p>
            </div>
            <PhoneCall className="size-4 shrink-0 text-primary" />
          </a>
        </div>
      </div>
      ) : null}

      <SectionTitle>Get home safe</SectionTitle>
      <ImageRow
        items={[
          { image: rideImg, title: "Rideshare", caption: "2 min away", to: "/leave" },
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
          Get me a ride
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
