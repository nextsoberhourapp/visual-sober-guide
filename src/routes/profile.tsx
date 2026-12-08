import { ManageSubscription } from "@/components/ManageSubscription";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import { cachedAndroidPlus, checkAndroidEntitlement } from "@/lib/iap-android";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  defaultProfile,
  loadProfile,
  saveProfile,
  readingStyles,
  newContactId,
  loadWins,
  winTotals,
  type Profile as ProfileData,
} from "@/lib/profile";
import {
  Sparkles,
  Clock,
  Crown,
  Map,
  PhoneCall,
  Trash2,
  UserPlus,
  Users,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { wipeSession } from "@/lib/wipe";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { AI_QUERY_KEYS, openAiChoice, turnAiOff, useAiConsent } from "@/lib/ai-consent";

import progressHome from "@/assets/home/progress-home.jpg";
import storyHome from "@/assets/home/story-home.jpg";
import {
  LinkButton,
  ListCard,
  MedicalDisclaimer,
  PhotoCard,
  PhotoPicker,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";
import { AppearanceControl } from "@/components/AppearanceControl";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Setup — Tune the App to Your Night" },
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
      <p className="pb-2 text-sm font-semibold tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <button
            key={String(o.v)}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onPick(o.v)}
            className={
              value === o.v
                ? "min-h-11 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
                : "min-h-11 rounded-full bg-surface px-5 py-2 text-sm font-semibold"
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
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [winHours, setWinHours] = useState(0);
  useEffect(() => setWinHours(winTotals(loadWins()).hours), []);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const qc = useQueryClient();
  const { consent: aiConsent } = useAiConsent();

  useEffect(() => {
    setP(loadProfile());
  }, []);

  // Android only: cached Plus first, then the server-verified entitlement.
  const [androidPlus, setAndroidPlus] = useState(false);
  useEffect(() => {
    if (isNativeIOS() || !isNativeAndroid()) return;
    let alive = true;
    setAndroidPlus(cachedAndroidPlus());
    void checkAndroidEntitlement().then((active) => alive && setAndroidPlus(active));
    return () => {
      alive = false;
    };
  }, []);

  const update = (patch: Partial<ProfileData>) => {
    const next = { ...p, ...patch };
    setP(next);
    saveProfile(next);
  };

  const privacyBlur = hidden ? "blur-sm select-none" : "";

  return (
    <Screen>
      <TopBar title="You" help />
      {androidPlus ? null : (
        <div className="px-5 pb-4">
          <LinkButton to="/plus" tone="warm" icon={Crown}>
            Go Plus
          </LinkButton>
        </div>
      )}
      <section className="flex items-center gap-4 px-5">
        <div className={privacyBlur}>
          <PhotoPicker
            photo={p.photo}
            alt="your profile photo"
            onPick={(photo) => update({ photo })}
            onClear={() => update({ photo: "" })}
          />
        </div>
        <div className="flex-1">
          <input
            type="text"
            value={p.name}
            placeholder="Add your name"
            aria-label="Your name"
            onChange={(e) => update({ name: e.target.value })}
            className={`w-full bg-transparent text-lg font-semibold outline-none placeholder:text-muted-foreground ${privacyBlur}`}
          />
          {winHours > 0 && (
            <p className={`text-xs text-muted-foreground ${privacyBlur}`}>{winHours} hours protected</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setHidden((v) => !v)}
          aria-label={hidden ? "Show my details" : "Hide my details"}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-surface-2 text-primary"
        >
          {hidden ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
        </button>

      </section>

      <div className="grid gap-2.5 px-5 pt-4">
        <PhotoCard
          to="/progress"
          image={progressHome}
          title="My hours won"
          caption="Your hours and Sober flex"
          icon={Clock}
          scrimClass="scrim-warm"
        />
        <ListCard to="/stories" image={storyHome} title="Real sober stories" caption="Real people, one honest line" />
      </div>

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
          onPick={(spiritual) =>
            update(
              spiritual
                ? { spiritual, tradition: p.tradition === "Not spiritual" ? "" : p.tradition }
                : { spiritual, tradition: "Not spiritual" },
            )
          }
        />
        {p.spiritual && (
          <Chips
            label="SCRIPTURE READING STYLE"
            value={p.readingStyle}
            options={readingStyles.map((r) => ({ v: r.v, l: r.l }))}
            onPick={(readingStyle) => update({ readingStyle })}
          />
        )}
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
      <div className="grid grid-cols-1 gap-2.5 px-5">
        {(p.contacts ?? []).map((c) => {
          const patch = (x: Partial<typeof c>) =>
            update({
              contacts: (p.contacts ?? []).map((y) =>
                y.id === c.id ? { ...y, ...x } : y,
              ),
            });
          return (
            <div key={c.id} className="rounded-2xl bg-surface p-4">
              <div className="flex items-center gap-2">
                <PhoneCall className="size-4 shrink-0 text-primary" />
                <input
                  type="text"
                  value={c.name}
                  placeholder="Name"
                  aria-label="Contact name"
                  onChange={(e) => patch({ name: e.target.value })}
                  className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none placeholder:text-muted-foreground"
                />
                <input
                  type="text"
                  value={c.role}
                  placeholder="Role"
                  aria-label={`Role for ${c.name || "contact"}`}
                  onChange={(e) => patch({ role: e.target.value })}
                  className="w-24 bg-transparent text-right text-xs text-muted-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  aria-label={`Remove ${c.name || "contact"}`}
                  onClick={() => {
                    if (confirmId === c.id) {
                      setConfirmId(null);
                      update({
                        contacts: (p.contacts ?? []).filter((y) => y.id !== c.id),
                      });
                    } else {
                      setConfirmId(c.id);
                    }
                  }}
                  className={
                    confirmId === c.id
                      ? "shrink-0 rounded-full bg-surface-2 px-3 py-2 text-xs font-semibold text-destructive uppercase"
                      : "flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted-foreground"
                  }

                >
                  {confirmId === c.id ? "Sure?" : <Trash2 className="size-3.5" />}
                </button>
              </div>
              <input
                type="tel"
                inputMode="tel"
                value={c.phone}
                placeholder="Add phone number"
                aria-label={`Phone number for ${c.name || "contact"}`}
                onChange={(e) => patch({ phone: e.target.value })}
                className={`mt-3 w-full rounded-xl bg-surface-2 px-3 py-2 text-sm outline-none placeholder:text-muted-foreground ${privacyBlur}`}
              />
            </div>
          );
        })}

        {(p.contacts ?? []).length === 0 && (
          <p className="text-sm text-muted-foreground">
            Add the people you trust. They stay on this phone.
          </p>
        )}

        <button
          type="button"
          onClick={() =>
            update({
              contacts: [
                ...(p.contacts ?? []),
                { id: newContactId(), name: "", role: "Friend", phone: "" },
              ],
            })
          }
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-surface-2 text-sm font-semibold"
        >
          <UserPlus className="size-4 text-primary" />
          Add contact
        </button>
      </div>

      <SectionTitle>Voice</SectionTitle>
      <VoiceBar text="Pick your voice. Turn autoplay on or off. The text always stays." />

      <SectionTitle>Settings</SectionTitle>
      <div className="grid gap-2.5 px-5">
        <AppearanceControl />
        {[
          { icon: Crown, label: "Plan", value: androidPlus ? "Plus" : "Free" },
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
        <button
          type="button"
          onClick={() => {
            if (aiConsent !== "yes") return openAiChoice();
            turnAiOff();
            // Drop AI ideas already in memory; late replies are discarded by withAiConsent.
            for (const k of AI_QUERY_KEYS) {
              void qc.cancelQueries({ queryKey: [k] });
              qc.removeQueries({ queryKey: [k] });
            }
          }}
          aria-pressed={aiConsent === "yes"}
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-left"
        >
          <Sparkles className="size-5 text-primary" />
          <span className="flex-1 text-sm font-medium">AI ideas &amp; Guide</span>
          <span className="text-xs text-muted-foreground">
            {aiConsent === "yes" ? "On" : "Off"}
          </span>
        </button>
      </div>
      <AiChoiceHost />

      <div className="px-5 pt-3">
        <LinkButton to="/plans" tone="quiet" icon={Map}>
          My saved plans
        </LinkButton>
      </div>


      {/* Apple 3.1.1: no outside payment path for digital access inside the iOS app. */}
      {isNativeIOS() ? null : (
        <div className="px-5 pt-3">
          <LinkButton to="/founding-supporter" tone="calm" icon={Users}>
            Support Next Sober Hour
          </LinkButton>
        </div>
      )}

      <SectionTitle>Subscription</SectionTitle>
      <div className="px-5">
        <ManageSubscription />
      </div>

      <SectionTitle>Your privacy</SectionTitle>

      <div className="grid gap-2.5 px-5">
        <div className="rounded-2xl bg-surface p-4">
          <div className="flex items-center gap-2">
            <Lock className="size-4 text-primary" />
            <p className="text-sm font-semibold">Your privacy and choices</p>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Your preferences and trusted contacts are saved on this device. Some features use
            external services for AI, voice, nearby places, and purchases. Voice Autoplay can send
            text automatically when enabled, and limited timer activity is sent to our server.
          </p>
        </div>

        <LinkButton to="/privacy" tone="quiet" icon={ShieldCheck}>
          How we handle your info
        </LinkButton>
      </div>

      <MedicalDisclaimer className="px-5 pt-6" />

      <div className="grid gap-2.5 px-5 pt-2.5">
        <button
          type="button"
          onClick={() => {
            if (confirmWipe) {
              setConfirmWipe(false);
              setHidden(false);
              setP(defaultProfile);
              void wipeSession(qc);
            } else {
              setConfirmWipe(true);
            }
          }}
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-surface-2 text-sm font-semibold text-destructive"
        >
          <Trash2 className="size-4" />
          {confirmWipe ? "Tap again to erase everything" : "Delete everything on this device"}
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 px-5 pt-4 text-xs text-muted-foreground">
        <Link to="/privacy">Privacy</Link>
        <span aria-hidden>·</span>
        <Link to="/terms">Terms</Link>
      </div>


    </Screen>
  );
}
