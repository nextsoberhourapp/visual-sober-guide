import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import {
  Brain,
  Check,
  Church,
  Compass,
  HandHeart,
  HeartHandshake,
  RefreshCw,
  Shuffle,

  Sparkles,
  Star,
  Sun,
  Moon,
  Feather,
  BookOpen,
  Flame,
  Waves,
  UserRound,
  Zap,
  PartyPopper,
  type LucideIcon,
} from "lucide-react";
import { ActionButton, SpeakButton } from "@/components/visual";
import { generateAdventures } from "@/lib/adventures.functions";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { buildAdventuresRequest, filterRepeats } from "@/lib/ai-payload";
import {
  defaultProfile,
  loadProfile,
  readingStyles,
  saveProfile,
  type Profile,
  type ReadingStyle,
} from "@/lib/profile";
import encourageImg from "@/assets/faith/encourage.jpg";
import prayImg from "@/assets/faith/pray.jpg";
import guidanceImg from "@/assets/faith/guidance.jpg";
import serveImg from "@/assets/faith/serve.jpg";
import outsideImg from "@/assets/outside.jpg";
import artImg from "@/assets/art.jpg";
import shelterImg from "@/assets/shelter.jpg";
import supportImg from "@/assets/support.jpg";
import gymImg from "@/assets/gym.jpg";
import sunriseImg from "@/assets/faith/sunrise.jpg";
import waterImg from "@/assets/faith/water.jpg";
import journalImg from "@/assets/faith/journal.jpg";
import serviceImg from "@/assets/faith/service.jpg";
import trailImg from "@/assets/faith/trail.jpg";
import gatherImg from "@/assets/faith/gather.jpg";
import moveImg from "@/assets/faith/move.jpg";
import starsImg from "@/assets/faith/stars.jpg";
import walkImg from "@/assets/walk.jpg";
import stepsImg from "@/assets/steps.jpg";
import stretchImg from "@/assets/stretch.jpg";
import breatheImg from "@/assets/breathe.jpg";
import rideImg from "@/assets/ride.jpg";
import coffeeImg from "@/assets/coffee.jpg";
import animalsImg from "@/assets/animals.jpg";
import activitiesImg from "@/assets/activities.jpg";
import blueprintImg from "@/assets/blueprint.jpg";
import companionImg from "@/assets/companion.jpg";
import { faithFallbackCards, type FaithCard } from "@/lib/faith-fallbacks";
import { secularFallbackCards, type SecularCard } from "@/lib/secular-fallbacks";
import { isVerbatimSource } from "@/lib/secular-quotes";
import { plainTitle, plainLine } from "@/lib/plain-title";
import { mergeFaithDeck } from "@/lib/faith-deck";

type FallbackCard = FaithCard | SecularCard;
type DeckItem = {
  id: string;
  title: string;
  why: string;
  firstStep: string;
  steps?: string[];
  minutes?: number;
  quote?: string | null;
  quoteSource?: string | null;
  /** true only for AI-personalized ideas appended after the built-in deck. */
  ai?: boolean;
};


/** Keyword -> photos, so each idea in the deck looks like itself (and no repeats). */
const imageMap: [string[], string[]][] = [
  [[outsideImg, trailImg, sunriseImg], ["walk", "hike", "outside", "outdoor", "park", "trail", "garden", "camp", "tree", "river", "beach"]],
  [[starsImg, sunriseImg, waterImg], ["sky", "star", "sunrise", "sunset", "moon", "horizon", "cloud", "dawn"]],
  [[artImg, journalImg], ["paint", "draw", "sketch", "craft", "make", "build", "clay", "collage", "music", "sing", "photo"]],
  [[journalImg, guidanceImg], ["write", "journal", "letter", "list", "gratitude", "note"]],
  [[serviceImg, shelterImg], ["volunteer", "shelter", "donate", "give", "serve", "food bank", "help someone", "neighbor", "kindness", "clean up", "litter"]],
  [[supportImg, gatherImg], ["call", "text", "friend", "family", "share", "invite", "together", "someone you", "group", "gathering", "service at"]],
  [[gymImg, moveImg], ["stretch", "run", "workout", "push", "lift", "dance", "move your body", "bike", "yoga"]],
  [[prayImg, encourageImg, waterImg], ["pray", "candle", "still", "silence", "breath", "sit", "quiet", "reflect", "meditate", "psalm", "read", "verse"]],
];

const allFaithImages = [
  prayImg, encourageImg, guidanceImg, serveImg, sunriseImg, waterImg,
  journalImg, serviceImg, trailImg, gatherImg, moveImg, starsImg,
];

const traditions: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "Christian", label: "Christian", icon: Church },
  { value: "Catholic", label: "Catholic", icon: BookOpen },
  { value: "Jewish", label: "Jewish", icon: Star },
  { value: "Muslim", label: "Muslim", icon: Moon },
  { value: "Buddhist", label: "Buddhist", icon: Feather },
  { value: "Spiritual, not religious", label: "Spiritual", icon: Sun },
];

const moments: { value: string; label: string; icon: LucideIcon }[] = [
  { value: "craving", label: "Craving", icon: Flame },
  { value: "anxiety", label: "Anxious", icon: Waves },
  { value: "loneliness", label: "Lonely", icon: UserRound },
  { value: "anger", label: "Angry", icon: Zap },
  { value: "celebration", label: "Celebrating", icon: PartyPopper },
];

type Intent = {
  value: string;
  label: string;
  icon: LucideIcon;
  image: string;
};

const intents: Intent[] = [
  { value: "encouragement", label: "Encourage me", icon: HeartHandshake, image: encourageImg },
  { value: "prayer or reflection", label: "Pray or reflect", icon: HandHeart, image: prayImg },
  { value: "spiritual guidance", label: "Spiritual guidance", icon: Compass, image: guidanceImg },
  { value: "a faith-based activity", label: "Faith-based activity", icon: Sparkles, image: serveImg },
];

/** NOT SPIRITUAL path: three plain actions, no religious language. */
const SECULAR = "Not spiritual";

const secularIntents: Intent[] = [
  { value: "encourage me", label: "Encourage me", icon: HeartHandshake, image: supportImg },
  { value: "help me reset", label: "Help me reset", icon: Waves, image: breatheImg },
  { value: "give me something to do", label: "Give me something to do", icon: Compass, image: activitiesImg },
];

const secularStyles: { v: string; l: string }[] = [
  { v: "quote", l: "Short quote" },
  { v: "plain", l: "Plain meaning" },
  { v: "science", l: "Science-based" },
  { v: "philosophy", l: "Philosophy" },
];

/** Photos for the secular deck — nothing faith-related. */
const secularImageMap: [string[], string[]][] = [
  [[walkImg, stepsImg, outsideImg], ["walk", "hike", "outside", "outdoor", "park", "trail", "block", "stairs", "hill", "step"]],
  [[gymImg, stretchImg], ["run", "workout", "push", "lift", "sweat", "bike", "stretch", "yoga", "dance", "move"]],
  [[artImg, blueprintImg], ["paint", "draw", "sketch", "craft", "make", "build", "clay", "photo", "write", "journal", "letter", "list"]],
  [[breatheImg, rideImg], ["breath", "breathe", "still", "sit", "quiet", "reset", "cold water", "ground", "exhale", "timer"]],
  [[supportImg, companionImg], ["call", "text", "friend", "family", "someone", "neighbor", "together", "share"]],
  [[shelterImg, activitiesImg], ["volunteer", "donate", "give", "serve", "clean", "litter", "help"]],
  [[coffeeImg, animalsImg], ["cook", "eat", "coffee", "tea", "music", "album", "song", "plant", "seed"]],
];

const allSecularImages = [
  walkImg, breatheImg, artImg, gymImg, supportImg, activitiesImg,
  stepsImg, stretchImg, coffeeImg, shelterImg, rideImg, blueprintImg,
];

/** Friendly shimmer placeholder shown while the AI is finding ideas. */
function SkeletonCard({ mins, intent }: { mins: number; intent: Intent }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-surface">
      <div className="relative h-52 w-full overflow-hidden bg-surface-2">
        <img
          src={intent.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-background/20 to-transparent animate-shimmer-sweep" />
        <div className="absolute inset-0 scrim-warm" />
        <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
          <Sparkles className="size-3.5 text-primary" />
          Finding something for you… please wait while we finish loading.
        </span>
      </div>
      <div className="p-4">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
          Your {mins} min
        </p>
        <div className="mt-2 h-7 w-3/4 rounded-lg bg-surface-2 animate-pulse" />
        <div className="mt-2 h-4 w-1/2 rounded-lg bg-surface-2 animate-pulse" />
        <div className="mt-4 grid gap-2">
          <div className="flex animate-pulse items-center gap-3 rounded-2xl bg-surface-2 p-3">
            <span className="size-9 shrink-0 rounded-full bg-surface" />
            <span className="h-4 flex-1 rounded-lg bg-surface" />
          </div>
          <div className="flex animate-pulse items-center gap-3 rounded-2xl bg-surface-2 p-3">
            <span className="size-9 shrink-0 rounded-full bg-surface" />
            <span className="h-4 flex-1 rounded-lg bg-surface" />
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          This only takes a few seconds.
        </p>
      </div>
    </section>
  );
}

export function SpiritualFlow({
  minutes,
  onContinue,
}: {
  minutes?: number;
  onContinue: (mins: number) => void;
}) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [tradition, setTradition] = useState<string>("");
  const [intent, setIntent] = useState<Intent | null>(null);
  const [moment, setMoment] = useState<string>("");
  const [readingStyle, setReadingStyle] = useState<ReadingStyle>("verse");
  const [secularStyle, setSecularStyle] = useState<string>("quote");
  const [batch, setBatch] = useState(0);

  /** NOT SPIRITUAL: nothing faith-related may appear anywhere below. */
  const secular = tradition === SECULAR;

  useEffect(() => {
    const p = loadProfile();
    setProfile(p);
    setTradition(p.tradition ?? (p.spiritual === false ? SECULAR : ""));
    setReadingStyle(p.readingStyle ?? "verse");
    setReady(true);
  }, []);

  const mins = minutes ?? profile.minutes;
  const askAi = useServerFn(generateAdventures);
  const { aiKey, consent } = useAiConsent();

  const ai = useQuery({
    enabled: ready && !!intent,
    queryKey: [
      "faith",
      aiKey,
      tradition,
      intent?.value,
      mins,
      profile.energy,
      profile.body,
      secular ? secularStyle : readingStyle,
      moment,
      batch,
    ],
    staleTime: aiStaleTime(5 * 60 * 1000),
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () =>
          askAi({
            data: buildAdventuresRequest(profile, {
              minutes: mins,
              spiritual: !secular,
              cat: secular ? "quiet" : "faith",
              supportTone: secular ? "straight" : "spiritual",
              // Tradition and reading style are sent ONLY for this faith-reading request:
              // the tradition decides which sacred text may be quoted.
              ...(secular
                ? {
                    secular: {
                      intent: intent?.value ?? null,
                      style: secularStyle,
                      moment: moment || null,
                    },
                  }
                : {
                    faith: {
                      tradition: tradition || null,
                      intent: intent?.value ?? null,
                      readingStyle,
                      moment: moment || null,
                    },
                  }),
            }),
            signal,
          }),
        { adventures: [], error: AI_OFF },
      ),
  });

  const aiError = ai.data?.error ?? (ai.isError ? "unavailable" : null);

  /** Identity of the current deck: choices + batch, never consent or skips. */
  const deckKey = JSON.stringify([
    secular,
    tradition,
    intent?.value ?? null,
    mins,
    profile.energy,
    profile.body,
    secular ? secularStyle : readingStyle,
    moment,
    batch,
  ]);

  // Built-in deck: built once per deckKey and frozen, so likes, skips and
  // consent changes never rebuild or reorder it.
  const builtInRef = useRef<{ key: string; cards: FallbackCard[] }>({ key: "", cards: [] });
  if (builtInRef.current.key !== deckKey) {
    builtInRef.current = {
      key: deckKey,
      cards: !intent
        ? []
        : secular
          ? secularFallbackCards({
              intent: intent.value,
              moment: moment || null,
              energy: profile.energy,
              style: secularStyle,
              minutes: mins,
            })
          : faithFallbackCards({
              intent: intent.value,
              tradition: tradition || null,
              moment: moment || null,
              energy: profile.energy,
              readingStyle,
              minutes: mins,
            }),
    };
  }
  const builtIn = builtInRef.current.cards;

  // AI cards: filtered once when the reply arrives, then frozen for this deck.
  // Lives only in screen memory; never written to storage.
  const [aiDeck, setAiDeck] = useState<{
    key: string;
    aiKey: string;
    data: unknown;
    cards: DeckItem[];
  } | null>(null);
  useEffect(() => {
    const data = ai.data;
    if (!data || !data.adventures.length) return;
    if (aiDeck && aiDeck.data === data) return;
    const cleaned = data.adventures.map((raw) => ({
      ...raw,
      title: plainTitle(raw.title),
      why: plainLine(raw.why),
    }));
    setAiDeck({
      key: deckKey,
      aiKey,
      data,
      cards: mergeFaithDeck(builtIn, cleaned, { rejected: profile.rejected }),
    });
    // Only a new reply triggers a merge; later profile.rejected changes do not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ai.data]);

  const aiItems: DeckItem[] =
    aiDeck && aiDeck.key === deckKey && aiDeck.aiKey === aiKey && aiKey === "ai-on"
      ? aiDeck.cards
      : [];
  const items: DeckItem[] = useMemo(
    () => (intent ? [...builtIn, ...aiItems] : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [builtIn, aiItems, intent],
  );

  /** "More personal ideas are on the way": only while consent is exactly yes and pending. */
  const aiPending = consent === "yes" && !!intent && ai.isFetching;
  const usingFallback = !!intent && !aiPending && aiItems.length === 0;

  // Current card tracked by ID, so appends never change the card on screen.
  const [curId, setCurId] = useState<string | null>(null);
  const foundAt = curId ? items.findIndex((it) => it.id === curId) : -1;
  const i = foundAt >= 0 ? foundAt : 0;
  const current = items[i];
  const setI = (n: number) => setCurId(n === 0 ? null : (items[n]?.id ?? null));

  /** One distinct photo per card in the deck. */
  const deckImages = useMemo(() => {
    const map = new Map<string, string>();
    const used = new Set<string>();
    const pool = secular ? secularImageMap : imageMap;
    const all = secular ? allSecularImages : allFaithImages;
    const last = secular ? walkImg : prayImg;
    for (const a of items) {
      const t = `${a.title} ${a.why} ${(a.steps ?? []).join(" ")}`.toLowerCase();
      let chosen: string | undefined;
      for (const [imgs, words] of pool) {
        if (!words.some((w) => t.includes(w))) continue;
        chosen = imgs.find((im) => !used.has(im)) ?? undefined;
        if (chosen) break;
      }
      chosen = chosen ?? all.find((im) => !used.has(im)) ?? intent?.image ?? last;
      used.add(chosen);
      map.set(a.id, chosen);
    }
    return map;
  }, [items, intent, secular]);

  const pickImage = (a: { id: string }) =>
    deckImages.get(a.id) ?? intent?.image ?? (secular ? walkImg : prayImg);

  const skip = () => {
    if (current) {
      const p = loadProfile();
      const next = {
        ...p,
        rejected: [...p.rejected, current.title].slice(-24),
      };
      setProfile(next);
      saveProfile(next);
    }
    if (i + 1 < items.length) setCurId(items[i + 1]!.id);
    else if (aiPending) {
      // Wrap instead of bumping batch, so the pending request isn't cancelled.
      setCurId(null);
    } else {
      setCurId(null);
      setBatch((b) => b + 1);
    }
  };

  /** New uplifting set: drop the current deck and ask for a fresh batch. */
  const shuffleDeck = () => {
    setCurId(null);
    setBatch((b) => b + 1);
  };


  const chooseReading = (r: ReadingStyle) => {
    setReadingStyle(r);
    setI(0);
    const next = { ...loadProfile(), readingStyle: r };
    setProfile(next);
    saveProfile(next);
  };

  const chooseTradition = (t: string) => {
    setTradition(t);
    setIntent(null);
    setI(0);
    const next = {
      ...loadProfile(),
      tradition: t,
      spiritual: t !== SECULAR,
    };
    setProfile(next);
    saveProfile(next);
  };


  if (!tradition) {
    return (
      <div className="animate-fade-in px-4">
        <h1 className="text-2xl leading-tight font-semibold">
          What fits you better?
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          One tap. We keep it respectful either way.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {traditions.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => chooseTradition(t.value)}
                className="flex min-h-[5.5rem] flex-col items-start justify-center gap-2.5 rounded-2xl bg-surface p-4 text-left transition-transform duration-200 active:scale-[0.99]"
              >
                <Icon className="size-6 text-primary" />
                <span className="text-sm font-semibold">{t.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => chooseTradition(SECULAR)}
            className="flex min-h-[5.5rem] flex-col items-start justify-center gap-2.5 rounded-2xl bg-surface p-4 text-left transition-transform duration-200 active:scale-[0.99]"
          >
            <Brain className="size-6 text-primary" />
            <span className="text-sm font-semibold">Not spiritual</span>
          </button>
          <button
            type="button"
            onClick={() => chooseTradition("Other")}
            className="flex min-h-[5.5rem] flex-col items-start justify-center gap-2.5 rounded-2xl bg-surface-2 p-4 text-left transition-transform duration-200 active:scale-[0.99]"
          >
            <Sparkles className="size-6 text-muted-foreground" />
            <span className="text-sm font-semibold">Prefer not to say</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in px-4">
      <AiChoiceHost />
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
          {tradition}
        </p>
        <button
          type="button"
          onClick={() => {
            setTradition("");
            setIntent(null);
          }}
          className="min-h-11 px-2 text-xs font-semibold text-muted-foreground underline"
        >
          Change
        </button>
      </div>

      <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        Where you are right now
      </p>
      <div className="mt-2 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {moments.map((m) => {
          const Icon = m.icon;
          const on = moment === m.value;
          return (
            <button
              key={m.value}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setMoment(on ? "" : m.value);
                setI(0);
              }}
              className={
                on
                  ? "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
                  : "flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 py-2 text-xs font-semibold text-muted-foreground"
              }
            >
              <Icon className="size-4" />
              {m.label}


            </button>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
        How do you want this said?
      </p>
      <div className="mt-2 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {(secular ? secularStyles : readingStyles).map((r) => {
          const on = secular ? secularStyle === r.v : readingStyle === r.v;
          return (
            <button
              key={String(r.v)}
              type="button"
              aria-pressed={on}
              onClick={() => {
                if (secular) {
                  setSecularStyle(String(r.v));
                  setI(0);
                } else {
                  chooseReading(r.v as ReadingStyle);
                }
              }}
              className={
                on
                  ? "min-h-11 shrink-0 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
                  : "min-h-11 shrink-0 rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold text-muted-foreground"
              }
            >
              {r.l}
            </button>
          );
        })}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2.5">
        {(secular ? secularIntents : intents).map((o, n) => {
          const Icon = o.icon;
          const on = intent?.value === o.value;
          const wide = secular && n === secularIntents.length - 1;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => {
                setIntent(o);
                setI(0);
              }}
                className={
                (on
                  ? "relative flex min-h-[5.5rem] flex-col items-start justify-center gap-2.5 overflow-hidden rounded-2xl bg-surface p-4 text-left ring-2 ring-primary transition-transform duration-200 active:scale-[0.99]"
                  : "relative flex min-h-[5.5rem] flex-col items-start justify-center gap-2.5 overflow-hidden rounded-2xl bg-surface p-4 text-left transition-transform duration-200 active:scale-[0.99]") +
                (wide ? " col-span-2" : "")
                }
            >
              <Icon className={on ? "size-6 text-primary" : "size-6 text-muted-foreground"} />
              <span className="text-sm font-semibold">{o.label}</span>
            </button>
          );
        })}
      </div>

      {intent && (
        <div className="mt-4 animate-fade-in">
          {aiPending && items.length > 0 && (
            <div
              data-testid="ai-on-the-way"
              className="mb-3 flex items-start gap-2.5 rounded-2xl bg-surface-2 p-3"
            >
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-xs leading-snug text-muted-foreground">
                More personal ideas are on the way.
              </p>
            </div>
          )}

          {usingFallback && items.length > 0 && (
            <div className="mb-3 flex items-start gap-2.5 rounded-2xl bg-surface-2 p-3">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
              <p className="text-xs leading-snug text-muted-foreground">
                {aiError === "busy"
                  ? "Our guide is with someone else right now, so we pulled five uplifting ideas we always keep ready."
                  : aiError === "credits"
                    ? "New ideas are paused for the moment — here are five uplifting standbys we keep close."
                    : "We keep these five ideas ready on purpose. Tap shuffle when you'd like a fresh set."}
              </p>
            </div>
          )}

          {items.length > 1 && current && (
            <div className="mb-2.5 flex items-center gap-2">
              <div className="flex flex-1 gap-1">
                {items.map((it, n) => (
                  <span
                    key={it.id}
                    className={
                      n <= i
                        ? "h-1 flex-1 rounded-full bg-primary transition-colors duration-300"
                        : "h-1 flex-1 rounded-full bg-surface-2 transition-colors duration-300"
                    }
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-muted-foreground">
                {i + 1} of {items.length}
              </span>
            </div>
          )}

          {current ? (
            <section
              key={current.id}
              className="relative animate-card-swap overflow-hidden rounded-3xl"
            >
              <img
                src={pickImage(current)}
                alt=""
                loading="lazy"
                decoding="async"
                width={1024}
                height={768}
                className="h-52 w-full object-cover"
              />
              <div className="absolute inset-0 scrim-warm" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                  Your {mins} min
                </p>
                {current.ai ? (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-background/60 px-2.5 py-1 text-[10px] font-semibold backdrop-blur-sm">
                    <Sparkles className="size-3 text-primary" />
                    AI-personalized idea
                  </span>
                ) : null}
                <h2 className="mt-1 text-2xl leading-tight font-semibold">
                  {current.title}
                </h2>
                {current.why ? (
                  <p className="mt-1 text-xs text-muted-foreground">{current.why}</p>
                ) : null}
              </div>
            </section>
          ) : (
            <section className="relative overflow-hidden rounded-3xl bg-surface">
              <img
                src={intent.image}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-52 w-full object-cover opacity-60"
              />
              <div className="absolute inset-0 scrim-warm" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                  Your {mins} min
                </p>
                <h2 className="mt-1 text-2xl leading-tight font-semibold">
                  Let's try that again
                </h2>
              </div>
            </section>
          )}

          {items.length > 1 && current && (
            <div className="mt-2.5 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {items.map((it, n) => (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => setI(n)}
                  aria-label={it.title}
                  aria-pressed={n === i}
                  className={
                    n === i
                      ? "relative size-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-primary"
                      : "relative size-16 shrink-0 overflow-hidden rounded-xl opacity-60"
                  }
                >
                  <img
                    src={pickImage(it)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {current ? (
            <>
              <div className="mt-3 flex justify-end">
                <SpeakButton
                  text={[
                    current.title,
                    current.why,
                    current.quote ? `${current.quote}. ${current.quoteSource ?? ""}` : "",
                    ...(current.steps?.length ? current.steps : [current.firstStep]),
                  ]
                    .filter(Boolean)
                    .join(". ")}
                  label="Listen"
                />
              </div>
              {current.quote ? (
                <figure className="mt-3 animate-rise-in rounded-2xl bg-surface-2 p-4">
                  <blockquote className="text-sm leading-snug italic">
                    {secular && !isVerbatimSource(current.quoteSource ?? null)
                      ? current.quote
                      : `“${current.quote}”`}
                  </blockquote>
                  {current.quoteSource ? (
                    <figcaption className="mt-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                      {current.quoteSource}
                    </figcaption>
                  ) : null}
                </figure>
              ) : (
                <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-surface-2 p-4">
                  <BookOpen className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p className="text-xs leading-snug text-muted-foreground">
                    {secular
                      ? "We're picking a line that matches this moment. It will appear as soon as it's ready."
                      : "We're choosing a verse that matches this moment. It will appear as soon as it's ready."}
                  </p>
                </div>
              )}

              <ol className="mt-3 grid gap-2">
                {(current.steps?.length ? current.steps : [current.firstStep]).map(
                  (s, n) => (
                    <li
                      key={`${current.id}-${n}`}
                      className="flex animate-rise-in items-center gap-3 rounded-2xl bg-surface p-3"
                      style={{ animationDelay: `${n * 90}ms` }}
                    >
                      <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full grad-calm text-base font-semibold text-primary-foreground">
                        <span className="relative">{n + 1}</span>
                      </span>

                      <span className="text-sm leading-snug">{s}</span>
                    </li>
                  ),
                )}
              </ol>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  {current.minutes || mins} min
                </span>
                <span className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  {tradition}
                </span>
                <span className="rounded-full bg-surface-2 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  {intent.label}
                </span>
              </div>


              <div className="mt-4 grid gap-2.5">
                <ActionButton icon={Check} onClick={() => onContinue(mins)}>
                  CONTINUE TO MY PLAN
                </ActionButton>
                <div className="grid grid-cols-2 gap-2.5">
                  <ActionButton tone="quiet" icon={RefreshCw} onClick={skip}>
                    SHOW ME ANOTHER
                  </ActionButton>
                  <ActionButton
                    tone="warm"
                    icon={Shuffle}
                    onClick={shuffleDeck}
                  >
                    SHUFFLE DECK
                  </ActionButton>
                </div>
                <ActionButton
                  tone="quiet"
                  icon={HeartHandshake}
                  onClick={() => navigate({ to: "/support" })}
                >
                  CALL A MENTOR
                </ActionButton>
              </div>
            </>
          ) : (
            !ai.isFetching && (
              <div className="mt-4 rounded-2xl bg-surface p-5 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-2">
                  <Sparkles className="size-6 text-primary" />
                </div>
                <p className="mt-3 text-sm font-semibold">
                  {aiError === "busy"
                    ? "The guide is busy right now"
                    : aiError === "credits"
                      ? "Fresh ideas are paused"
                      : "Nothing came through this time"}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {aiError === "busy"
                    ? "Lots of people are leaning on the guide at the moment. We'll have fresh ideas ready in a few seconds."
                    : aiError === "credits"
                      ? "We're keeping the lights low on new ideas. Tap Try Again to load your standby cards."
                      : "We keep five uplifting ideas ready just in case. Tap Try Again to bring them up."}
                </p>
                <div className="mt-3">
                  <ActionButton
                    tone="quiet"
                    icon={RefreshCw}
                    onClick={() => {
                      setI(0);
                      setBatch((b) => b + 1);
                    }}
                  >
                    TRY AGAIN
                  </ActionButton>
                </div>
              </div>
            )
          )}
        </div>
      )}

    </div>
  );
}
