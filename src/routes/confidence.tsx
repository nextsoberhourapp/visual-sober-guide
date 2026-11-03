import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  Heart,
  Sparkles,
  MessageSquare,
  Users,
  MessageCircle,
  UserPlus,
  Flame,
  Wind,
  Meh,
  LogOut,
  MapPin,
  RefreshCw,
  Loader2,
  Play,
  Music,
  Smile,
  Eye,
  Brain,
  HeartHandshake,
  ThumbsDown,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import dating from "@/assets/dating.jpg";
import mocktails from "@/assets/mocktails.jpg";
import myself from "@/assets/myself.jpg";
import support from "@/assets/support.jpg";
import exitlineImg from "@/assets/exitline.jpg";
import rooftopImg from "@/assets/rooftop.jpg";
import coffeeImg from "@/assets/coffee.jpg";
import outsideImg from "@/assets/outside.jpg";
import stretchImg from "@/assets/stretch.jpg";
import artImg from "@/assets/art.jpg";
import bowlingImg from "@/assets/bowling.jpg";
import { DC_IDEAS, dcDeck, dcIdeaForStep, type DcImage } from "@/lib/library/confidence";
import {
  ActionButton,
  ImageRow,
  LinkButton,
  LoadingMessage,
  MoreOptions,
  PhotoCard,
  Screen,
  SectionTitle,
  SpeakButton,
  TopBar,
  WhyChip,
} from "@/components/visual";
import { VoiceBar } from "@/components/VoiceBar";
import {
  defaultProfile,
  loadProfile,
  markLiked,
  saveProfile,
  whyTags,
  type Profile,
} from "@/lib/profile";
import {
  confidenceQuickHelp,
  generateConfidenceChallenge,
} from "@/lib/confidence.functions";
import { findNearby } from "@/lib/nearby.functions";
import { mapsQueryOptions } from "@/lib/maps-query";
import { MapsLocationNotice } from "@/components/MapsLocationNotice";
import {
  GoogleAttribution,
  PhotoAttribution,
  PlaceAttributions,
} from "@/components/GoogleAttribution";
import { AiChoiceHost, AiNeutralState } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { buildConfidenceChallengeRequest, buildConfidenceHelpRequest } from "@/lib/ai-payload";

export const Route = createFileRoute("/confidence")({
  head: () => ({
    meta: [
      { title: "Dating & Confidence — Sober and Steady" },
      {
        name: "description",
        content:
          "Turn borrowed confidence into the real thing — one small move at a time.",
      },
      { property: "og:title", content: "Dating & Confidence" },
      {
        property: "og:description",
        content: "Real confidence, one small move at a time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Confidence,
});

type Goal = { v: string; l: string; icon: LucideIcon };

const goals: Goal[] = [
  { v: "Talk to people", l: "Talk to people", icon: MessageCircle },
  { v: "Flirt", l: "Flirt", icon: Flame },
  { v: "Dance", l: "Dance", icon: Music },
  { v: "Stop overthinking", l: "Stop overthinking", icon: Brain },
  { v: "Feel attractive", l: "Feel attractive", icon: Sparkles },
  { v: "Feel sexually confident", l: "Feel confident in bed", icon: HeartHandshake },
  { v: "Join conversations", l: "Join conversations", icon: UserPlus },
  { v: "Handle rejection", l: "Handle rejection", icon: ThumbsDown },
  { v: "Feel less awkward", l: "Feel less awkward", icon: Meh },
  { v: "Be more outgoing", l: "Be more outgoing", icon: Smile },
];

type HelpKind = "say" | "join" | "flirt" | "awkward" | "calm";

const helps: { v: HelpKind; l: string; icon: LucideIcon }[] = [
  { v: "say", l: "What do I say?", icon: MessageCircle },
  { v: "join", l: "Help me join in", icon: UserPlus },
  { v: "flirt", l: "Help me flirt", icon: Flame },
  { v: "awkward", l: "I feel awkward", icon: Meh },
  { v: "calm", l: "Help me calm down", icon: Wind },
];

const intimacy: { v: string; l: string; icon: LucideIcon }[] = [
  { v: "Show attraction out loud", l: "Say I'm into you", icon: Heart },
  { v: "Say what I want and don't want", l: "Wants & boundaries", icon: MessageSquare },
  { v: "Slow down and stay present sober", l: "Slow it down", icon: Eye },
];

/** Sober-friendly social experiences, ordered by how much exposure they ask for. */
const socialQueries = {
  easy: ["museum", "art class", "trivia night", "bookstore event", "cooking class"],
  bold: ["comedy club", "live jazz club", "dance class", "open mic night", "bowling alley"],
  active: ["skating rink", "hiking group meetup", "climbing gym", "recreational sports league"],
};

function socialQueryFor(p: Profile, n: number) {
  const pool =
    p.social === "people"
      ? [...socialQueries.bold, ...socialQueries.easy]
      : [...socialQueries.easy, ...socialQueries.bold];
  const list = p.energy === "high" || p.body === "athletic" ? [...pool, ...socialQueries.active] : pool;
  return list[n % list.length]!;
}

const dcImages: Record<DcImage, string> = {
  dating,
  coffee: coffeeImg,
  myself,
  support,
  stretch: stretchImg,
  art: artImg,
  bowling: bowlingImg,
  leave: exitlineImg,
};

/** Built-in deck: works with AI off. Skip and like use the existing profile lists. */
function BuiltInDeck({ profile, onChange }: { profile: Profile; onChange: () => void }) {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const deck = dcDeck(profile.minutes, profile.rejected);
  const d = dcIdeaForStep(deck, i);

  // Older releases saved every "Something Different" tap as a permanent rejection.
  // Give those participants a way to restore only Dating & Confidence ideas.
  if (!d) {
    return (
      <>
        <SectionTitle>Built-in ideas</SectionTitle>
        <div className="mx-5 space-y-3 rounded-3xl bg-surface p-4">
          <p className="text-sm text-muted-foreground">
            No more ideas available for this time window. You can bring back the ones you previously skipped.
          </p>
          <ActionButton
            tone="quiet"
            icon={RefreshCw}
            onClick={() => {
              const latest = loadProfile();
              const datingIds = new Set(DC_IDEAS.map((idea) => idea.id));
              saveProfile({
                ...latest,
                rejected: latest.rejected.filter((id) => !datingIds.has(id)),
              });
              setI(0);
              onChange();
            }}
          >
            SHOW MY IDEAS AGAIN
          </ActionButton>
        </div>
      </>
    );
  }
  return (
    <>
      <SectionTitle>Built-in ideas</SectionTitle>
      <div className="mx-5 overflow-hidden rounded-3xl bg-surface">
        <img
          src={dcImages[d.image]}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-36 w-full object-cover"
        />
        <div className="p-4">
          <p className="text-base font-semibold">{d.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {d.minutes} min · {d.firstStep}
          </p>
          <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
            Idea {(i % deck.length) + 1} of {deck.length}
          </p>
          <div className="mt-3 flex justify-end">
            <SpeakButton text={`${d.title}. ${d.firstStep}`} />
          </div>
          <div className="mt-3 space-y-2">
            {d.needsDestination ? (
              <ActionButton icon={MapPin} onClick={() => navigate({ to: "/nearby" })}>
                FIND A PLACE NEAR ME
              </ActionButton>
            ) : (
              <ActionButton
                icon={Play}
                onClick={() => {
                  markLiked(d.id);
                  navigate({ to: "/hour", search: { m: d.minutes, a: d.title } });
                }}
              >
                TRY THIS
              </ActionButton>
            )}
            {deck.length > 1 ? (
              <ActionButton
                tone="quiet"
                icon={RefreshCw}
                onClick={() => setI((current) => current + 1)}
              >
                SOMETHING DIFFERENT
              </ActionButton>
            ) : (
              <p className="text-center text-xs text-muted-foreground">
                This is the only idea available for your selected time.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function Confidence() {
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [goal, setGoal] = useState<string | null>(null);
  const [intimacyFocus, setIntimacyFocus] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [help, setHelp] = useState<HelpKind | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [denied, setDenied] = useState(false);
  const [seed, setSeed] = useState(0);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  const { aiKey } = useAiConsent();
  const profileKey = useMemo(() => buildConfidenceHelpRequest("say", profile).profile, [profile]);

  const askChallenge = useServerFn(generateConfidenceChallenge);
  const askHelp = useServerFn(confidenceQuickHelp);
  const askNearby = useServerFn(findNearby);

  const challenge = useQuery({
    enabled: !!goal,
    queryKey: ["confidence-challenge", aiKey, goal, round, profileKey],
    staleTime: aiStaleTime(30 * 60 * 1000),
    retry: false,
    // Only the tapped goal option is sent; intimacy text is never sent.
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () => askChallenge({ data: buildConfidenceChallengeRequest(goal!, profile), signal }),
        { challenge: null, error: AI_OFF },
      ),
  });

  const quick = useQuery({
    enabled: !!help,
    queryKey: ["confidence-help", aiKey, help, profileKey],
    staleTime: aiStaleTime(30 * 60 * 1000),
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () => askHelp({ data: buildConfidenceHelpRequest(help!, profile), signal }),
        { lines: [], error: AI_OFF },
      ),
  });

  const query = useMemo(() => socialQueryFor(profile, seed), [profile, seed]);

  const nearby = useQuery({
    enabled: !!coords,
    queryKey: [
      "confidence-nearby",
      coords ? coords.lat.toFixed(2) : "",
      coords ? coords.lng.toFixed(2) : "",
      query,
      3,
      true,
    ],
    ...mapsQueryOptions,
    queryFn: ({ signal }) =>
      askNearby({
        data: { lat: coords!.lat, lng: coords!.lng, query, radiusMeters: 16000, resultLimit: 3, includePhotos: true },
        signal,
      }),
  });

  const requestLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setDenied(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setDenied(true),
      { timeout: 10000 },
    );
  };

  const c = challenge.data?.challenge ?? null;
  const places = (nearby.data?.places ?? []).slice(0, 3);

  const pickGoal = (v: string) => {
    setGoal(v);
    setIntimacyFocus(null);
    setRound(0);
    setHelp(null);
  };

  return (
    <Screen>
      <AiChoiceHost />
      <TopBar title="Dating & confidence" />

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={dating}
          alt="Two adults on a rooftop date with alcohol-free drinks"
          loading="lazy"
          decoding="async"
          width={1024}
          height={768}
          className="h-56 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <p className="absolute inset-x-0 bottom-0 p-4 text-lg font-semibold">
          Borrowed confidence → real confidence
        </p>
      </section>

      <div className="pt-4">
        <VoiceBar text="You don't need a drink to be interesting. Pick the one thing drinking used to do for you." />
      </div>

      <SectionTitle>Quick help</SectionTitle>
      <div className="flex gap-2 overflow-x-auto px-5 pb-1">
        {helps.map((h) => (
          <button
            key={h.v}
            type="button"
            onClick={() => setHelp(help === h.v ? null : h.v)}
            className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold ${
              help === h.v ? "grad-calm text-primary-foreground" : "bg-surface text-foreground"
            }`}
          >
            <h.icon className="size-4" />
            {h.l}
          </button>
        ))}
        <a
          href="/leave"
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface px-4 py-2.5 text-xs font-semibold text-foreground"
        >
          <LogOut className="size-4" />
          Help me leave
        </a>
      </div>

      {help ? (
        <div className="mx-5 mt-3 rounded-2xl bg-surface p-4">
          {quick.isFetching ? (
            <LoadingMessage />
          ) : quick.data?.lines.length ? (
            <>
              <ul className="space-y-2">
                {quick.data.lines.map((line) => (
                  <li key={line} className="text-sm leading-snug">
                    {line}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center gap-2">
                <SpeakButton text={quick.data.lines.join(". ")} />
                <button
                  type="button"
                  onClick={() => void quick.refetch()}
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-surface-2 px-4 text-xs font-semibold"
                >
                  <RefreshCw className="size-3.5" />
                  Another
                </button>
              </div>
            </>
          ) : (
            <AiNeutralState
              mode={quick.data?.error === AI_OFF ? "off" : "unavailable"}
              onRetry={() => void quick.refetch()}
            />
          )}
        </div>
      ) : null}

      <SectionTitle>What did drinking help you do?</SectionTitle>
      <div className="grid grid-cols-2 gap-2 px-5">
        {goals.map((g) => (
          <button
            key={g.v}
            type="button"
            onClick={() => pickGoal(g.v)}
            className={`flex min-h-11 items-center gap-2 rounded-2xl px-3 py-3 text-left text-xs font-semibold ${
              goal === g.v ? "grad-calm text-primary-foreground" : "bg-surface text-foreground"
            }`}
          >
            <g.icon className="size-4 shrink-0" />
            {g.l}
          </button>
        ))}
      </div>

      {goal ? (
        <div className="mx-5 mt-4 rounded-3xl bg-surface p-4">
          {challenge.isFetching ? (
            <LoadingMessage />
          ) : c ? (
            <>
              <p className="text-base font-semibold">{c.title}</p>
              <WhyChip
                tags={whyTags(profile, {
                  minutes: c.minutes,
                  social: goal === "Stop overthinking" ? "alone" : "people",
                })}
              />
              <p className="mt-2 text-sm leading-snug">{c.opener}</p>
              <p className="mt-2 text-sm leading-snug text-muted-foreground">{c.challenge}</p>
              <p className="mt-2 text-xs text-muted-foreground">{c.why}</p>

              <div className="mt-3">
                <SpeakButton text={`${c.title}. ${c.opener}. ${c.challenge}`} />
              </div>

              <div className="mt-3 space-y-2">
                <LinkButton
                  to="/hour"
                  search={{ m: c.minutes, a: c.title }}
                  icon={Play}
                >
                  TRY THIS
                </LinkButton>
                <ActionButton
                  tone="quiet"
                  icon={RefreshCw}
                  onClick={() => setRound((r) => r + 1)}
                >
                  SOMETHING DIFFERENT
                </ActionButton>
                <LinkButton to="/leave" tone="quiet" icon={LogOut}>
                  HELP ME LEAVE
                </LinkButton>
              </div>
            </>
          ) : (
            <AiNeutralState
              mode={challenge.data?.error === AI_OFF ? "off" : "unavailable"}
              onRetry={() => void challenge.refetch()}
            />
          )}
        </div>
      ) : null}

      <SectionTitle>Pick one</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        <PhotoCard to="/mocktails" image={mocktails} title="Order first" icon={Sparkles} />
        <PhotoCard to="/leave" image={exitlineImg} title="Exit line" icon={MessageSquare} />
      </div>

      <MoreOptions label="Sober intimacy confidence">
        <div className="space-y-2 px-1">
          <p className="px-1 text-xs text-muted-foreground">
            Adult, respectful, consent first. Pick what you want help with.
          </p>
          {intimacy.map((i) => (
            <button
              key={i.v}
              type="button"
              onClick={() => {
                setGoal(i.v);
                setIntimacyFocus(i.v);
                setRound(0);
                setHelp(null);
              }}
              className={`flex min-h-11 w-full items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold ${
                intimacyFocus === i.v
                  ? "grad-calm text-primary-foreground"
                  : "bg-surface text-foreground"
              }`}
            >
              <i.icon className="size-4 shrink-0" />
              {i.l}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 pt-3">
          <PhotoCard to="/myself" image={myself} title="Calm my nerves" icon={Heart} />
          <PhotoCard to="/support" image={support} title="Text my person" icon={Users} />
        </div>
      </MoreOptions>

      <BuiltInDeck profile={profile} onChange={() => setProfile(loadProfile())} />

      {/* Future feature: informational teaser only. No dead link or active matching. */}
      <section aria-label="Clues & Chemistry coming soon" className="mx-5 mt-6 overflow-hidden rounded-3xl border border-border bg-surface p-4">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-2xl">🗺️</span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Coming soon</p>
            <h2 className="mt-1 text-lg font-semibold">Clues & Chemistry</h2>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Follow the clues. Discover new places. Build confidence—and maybe make a genuine human connection along the way.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Choose your adventure: explore on your own, or opt in to meeting people. Human connection is always optional—never a surprise.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          More details and a video preview are on the way. This feature is not available yet.
        </p>
      </section>

      <SectionTitle>Sober date ideas</SectionTitle>
      <ImageRow
        items={[
          { image: rooftopImg, title: "Rooftop view", caption: "60 min" },
          { image: coffeeImg, title: "Coffee tasting", caption: "45 min" },
          { image: outsideImg, title: "Sunset walk", caption: "30 min" },
        ]}
      />

      <div className="px-5 pt-3">
        {!coords ? (
          <div className="grid gap-2">
            <MapsLocationNotice />
            <ActionButton tone="quiet" icon={MapPin} onClick={requestLocation}>
              {denied ? "Location off — tap to try again" : "Find real ones near me"}
            </ActionButton>
          </div>
        ) : nearby.isFetching ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Looking for {query} near you…
          </div>
        ) : places.length ? (
          <div className="space-y-2">
            <div className="space-y-2 rounded-2xl bg-surface/60 p-2">
              {places.map((p) => (
                <div key={p.id} className="rounded-2xl bg-surface p-3">
                  <a
                    href={p.mapsUri ?? p.website ?? "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-3"
                  >
                    {p.photo ? (
                      <img
                        src={p.photo}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
                        className="size-14 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-surface-2">
                        <MapPin className="size-5" />
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{p.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {[p.description, p.distanceMiles ? `${p.distanceMiles} mi` : null, p.cost]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </span>
                  </a>
                  {p.photo ? (
                    <div className="-mx-4">
                      <PhotoAttribution meta={p.photoMeta} />
                    </div>
                  ) : null}
                  <PlaceAttributions items={p.attributions} />
                </div>
              ))}
              <div className="px-1">
                <GoogleAttribution />
              </div>
            </div>
            <ActionButton tone="quiet" icon={RefreshCw} onClick={() => setSeed((s) => s + 1)}>
              Show another kind
            </ActionButton>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Nothing open nearby for {query} right now — the ideas above still work.
          </p>
        )}
      </div>

      <div className="px-5 pt-6">
        <LinkButton to="/hour" search={{ m: 60, a: "Stay steady" }} icon={Heart}>
          Start my hour
        </LinkButton>
      </div>
    </Screen>
  );
}
