import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  defaultProfile,
  loadProfile,
  saveProfile,
  readingStyles,
  type Profile as ProfileData,
} from "@/lib/profile";
import { Bell, Church, Trophy, CupSoda, Mic, Crown, Map, Heart, PhoneCall } from "lucide-react";

import story from "@/assets/story.jpg";
import faith from "@/assets/faith.jpg";
import gameday from "@/assets/gameday.jpg";
import mocktails from "@/assets/mocktails.jpg";
import blueprint from "@/assets/blueprint.jpg";
import dating from "@/assets/dating.jpg";
import {
  LinkButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Setup — Preferences & Profile" },
      {
        name: "description",
        content:
          "Choose what shows up first: game day, faith, drink ideas, voice support and reminders.",
      },
      { property: "og:title", content: "Your Setup" },
      { property: "og:description", content: "Tune the app to your night." },
    ],
  }),
  component: Profile,
});

function Chips<T extends string | number | boolean>({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: T;
  options: { v: T; l: string }[];
  onPick: (v: T) => void;
}) {
  return (
    <div className="px-5">
      <p className="pb-2 text-xs font-semibold tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onPick(o.v)}
            className={
              value === o.v
                ? "rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                : "rounded-full bg-surface px-4 py-2 text-xs font-semibold"
            }
          >
            {o.l}
          </button>
        ))}
      </div>
    </div>
  );
}

function Profile() {
  const [p, setP] = useState<ProfileData>(defaultProfile);

  useEffect(() => {
    setP(loadProfile());
  }, []);

  const update = (patch: Partial<ProfileData>) => {
    const next = { ...p, ...patch };
    setP(next);
    saveProfile(next);
  };

  return (
    <Screen>
      <TopBar title="You" />


      <section className="flex items-center gap-4 px-5">
        <PhotoPicker
          photo={p.photo}
          fallback={story}
          alt="your profile photo"
          onPick={(photo) => update({ photo })}
          onClear={() => update({ photo: "" })}
        />
        <div className="flex-1">
          <input
            type="text"
            value={p.name}
            placeholder="Your name"
            aria-label="Your name"
            onChange={(e) => update({ name: e.target.value })}
            className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-muted-foreground"
          />
          <p className="text-xs text-muted-foreground">20 hours protected</p>
        </div>
      </section>

      <SectionTitle>Your adventure setup</SectionTitle>
      <div className="grid gap-4">
        <Chips
          label="ENERGY RIGHT NOW"
          value={p.energy}
          options={[
            { v: "low" as const, l: "Low" },
            { v: "med" as const, l: "Medium" },
            { v: "high" as const, l: "High" },
          ]}
          onPick={(energy) => update({ energy })}
        />
        <Chips
          label="BODY & MOVEMENT"
          value={p.body}
          options={[
            { v: "seated" as const, l: "Seated friendly" },
            { v: "light" as const, l: "Light movement" },
            { v: "athletic" as const, l: "Full athletic" },
          ]}
          onPick={(body) => update({ body })}
        />
        <Chips
          label="TIME"
          value={p.minutes}
          options={[
            { v: 5 as const, l: "5 min" },
            { v: 10 as const, l: "10 min" },
            { v: 15 as const, l: "15 min" },
            { v: 20 as const, l: "20 min" },
            { v: 30 as const, l: "30 min" },
            { v: 60 as const, l: "60 min" },
          ]}
          onPick={(minutes) => update({ minutes })}
        />
        <Chips
          label="ALONE OR WITH PEOPLE"
          value={p.social}
          options={[
            { v: "alone" as const, l: "Alone" },
            { v: "people" as const, l: "With people" },
          ]}
          onPick={(social) => update({ social })}
        />
        <Chips
          label="BUDGET"
          value={p.budget}
          options={[
            { v: "free" as const, l: "Free" },
            { v: "cheap" as const, l: "Cheap" },
          ]}
          onPick={(budget) => update({ budget })}
        />
        <Chips
          label="FAITH IDEAS"
          value={p.spiritual}
          options={[
            { v: true, l: "On" },
            { v: false, l: "Off" },
          ]}
          onPick={(spiritual) => update({ spiritual })}
        />
        <Chips
          label="SCRIPTURE READING STYLE"
          value={p.readingStyle}
          options={readingStyles.map((r) => ({ v: r.v, l: r.l }))}
          onPick={(readingStyle) => update({ readingStyle })}
        />
        <div className="px-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            A cause you care about
          </p>
          <input
            type="text"
            value={p.cause ?? ""}
            placeholder="Animal shelter, food bank, kids…"
            aria-label="A cause you care about"
            onChange={(e) => update({ cause: e.target.value })}
            className="mt-2 w-full rounded-xl bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>



      <SectionTitle>Trusted contacts</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {(p.contacts ?? []).map((c) => (
          <div key={c.id} className="rounded-2xl bg-surface p-4">
            <div className="flex items-center gap-2">
              <PhoneCall className="size-4 text-primary" />
              <p className="flex-1 text-sm font-semibold">{c.name}</p>
              <span className="text-xs text-muted-foreground">{c.role}</span>
            </div>
            <input
              type="tel"
              inputMode="tel"
              value={c.phone}
              placeholder="Add phone number"
              aria-label={`Phone number for ${c.name}`}
              onChange={(e) =>
                update({
                  contacts: (p.contacts ?? []).map((x) =>
                    x.id === c.id ? { ...x, phone: e.target.value } : x,
                  ),
                })
              }
              className="mt-3 w-full rounded-xl bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        ))}
      </div>

      <SectionTitle>Show me more of</SectionTitle>

      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/gameday" image={gameday} title="Game day" icon={Trophy} />
        <PhotoCard to="/faith" image={faith} title="Faith" icon={Church} />
        <PhotoCard to="/mocktails" image={mocktails} title="Drink ideas" icon={CupSoda} />
        <PhotoCard to="/blueprint" image={blueprint} title="Plan ahead" icon={Map} />
        <PhotoCard to="/confidence" image={dating} title="Dating & confidence" icon={Heart} />
      </div>

      <SectionTitle>Voice</SectionTitle>
      <VoiceBar text="Pick your voice. Turn autoplay on or off. The text always stays." />

      <SectionTitle>Settings</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {[
          { icon: Bell, label: "Remind me later", value: "8:00 PM" },
          { icon: Mic, label: "Voice support", value: "On" },
          { icon: Crown, label: "Plan", value: "Free" },
        ].map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-2xl bg-surface p-4"
          >
            <Icon className="size-5 text-primary" />
            <span className="flex-1 text-sm font-medium">{label}</span>
            <span className="text-xs text-muted-foreground">{value}</span>
          </div>
        ))}
      </div>

      <div className="px-5 pt-6">
        <LinkButton to="/plus" tone="warm" icon={Crown}>
          Go Plus
        </LinkButton>
      </div>
    </Screen>
  );
}
