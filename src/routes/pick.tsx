import { freePassState } from "@/lib/free-pass";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Shuffle,
  LifeBuoy,
  Sparkles,
  Clock,
  MapPin,
  ArrowLeft,
  Wind,
} from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import {
  ActionButton,
  DisclaimerButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
  WhyChip,
  SpeakButton,
  AltPicks, Pic } from "@/components/visual";
import { alternates, nextDifferentIndex, surpriseIndex } from "@/lib/deck";
import { URL_EXCLUDED_PICK_CATEGORIES } from "@/lib/nav-state";
import { generateAdventures } from "@/lib/adventures.functions";
import {
  categoryLabels,
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  saveProfile,
  timeOptions,
  whyTags,
  type Category,
  type Profile,
} from "@/lib/profile";
import { rankedFor } from "@/lib/activity-images";
import { photoFor } from "@/lib/activity-photo";
import { dedupePhotos } from "@/lib/dedupe-photos";
import { plainTitle, plainLine } from "@/lib/plain-title";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, readAiConsent, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { isCalmCard } from "@/lib/calm-card";
import { buildAdventuresRequest, filterRepeats } from "@/lib/ai-payload";
import {
  CAR_GUARD_STEP,
  fitsBuiltIn,
  isCarDriveStep,
  isScenicDrive,
  scenicFits,
} from "@/lib/scenic";

const cats: Category[] = [
  "drink",
  "outside",
  "quiet",
  "creative",
  "social",
  "move",
  "gameday",
  "faith",
];

export const Route = createFileRoute("/pick")({
  validateSearch: (search: Record<string, unknown>): { k?: Category | undefined } => {
    const k = String(search["k"] ?? "");
    // "faith" is never accepted from the web address (it is recorded by logs/analytics).
    return {
      k:
        (cats as string[]).includes(k) && !URL_EXCLUDED_PICK_CATEGORIES.includes(k)
          ? (k as Category)
          : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Picked For You — Your Next Sober Adventure" },
      {
        name: "description",
        content:
          "One good idea for the hour in front of you, right now. Not it? Try something different.",
      },
      { property: "og:title", content: "Picked For You" },
      { property: "og:description", content: "Not feeling that? Let's find something different." },
    ],
  }),
  component: Pick,
});

type Card = {
  id: string;
  title: string;
  caption: string;
  image: string;
  firstStep?: string;
  cat?: Category | undefined;
  minutes?: number | undefined;
  ai?: boolean;
  needsDestination?: boolean;
};

export { fitsBuiltIn };

/** Pick card tags: never claim an over-time idea fits the chosen window. */
export function cardTags(profile: Profile, card: { minutes?: number | undefined }, cat?: Category) {
  const tags = whyTags(profile, {
    ...(typeof card.minutes === "number" ? { minutes: card.minutes } : {}),
    ...(cat ? { cat } : {}),
  });
  return typeof card.minutes === "number" && card.minutes > profile.minutes
    ? tags.filter((t) => t.kind !== "time")
    : tags;
}

export { CAR_GUARD_STEP };

function isBreathingCueCard(card: Card) {
  const t = card.title.toLowerCase();
  return (
    card.id === "ride-wave" ||
    t.includes("craving wave") ||
    t.includes("urge wave") ||
    t.includes("surf the wave")
  );
}

function Pick() {
  const { k } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const [showTime, setShowTime] = useState(false);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [i, setI] = useState(0);
  const [batch, setBatch] = useState(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [surprised, setSurprised] = useState(false);
  // Speed: the unanswered AI choice waits until the first photo is on screen (max 1.5 s).
  const [firstCardShown, setFirstCardShown] = useState(false);
  // Speed: only the very first card skips its fade; every later change animates.
  const [firstPaint, setFirstPaint] = useState(true);

  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  // An old link may still carry ?k=faith: show the general mix and clean the address.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = new URLSearchParams(window.location.search).get("k");
    if (raw && URL_EXCLUDED_PICK_CATEGORIES.includes(raw)) {
      void navigate({ to: "/pick", search: {}, replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    setI(0);
  }, [k]);

  const askAi = useServerFn(generateAdventures);
  const { aiKey } = useAiConsent();

  const ai = useQuery({
    enabled: ready && firstCardShown,
    queryKey: [
      "adventures",
      aiKey,
      k ?? "any",
      batch,
      profile.energy,
      profile.body,
      profile.minutes,
      profile.budget,
      profile.social,
      profile.mobility,
      profile.spiritual,
      profile.interests.join(","),
      profile.triggers.join(","),
    ],
    staleTime: aiStaleTime(30 * 60 * 1000),
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () => askAi({ data: buildAdventuresRequest(profile, { cat: k ?? null }), signal }),
        { adventures: [], error: AI_OFF },
      ),
  });

  const fallback = useMemo(() => rankedFor(profile, k), [profile, k]);
  // Visit-only: skipped ideas brought back on request. Saved skips never change,
  // and the same time/seated/retired rules still apply via rankedFor + fitsBuiltIn.
  const [showSkipped, setShowSkipped] = useState(false);
  useEffect(() => setShowSkipped(false), [k]);
  const skippedBack = useMemo(
    () => rankedFor({ ...profile, rejected: [] }, k).filter((s) => fitsBuiltIn(s, profile.minutes)),
    [profile, k],
  );

  const cards: Card[] = useMemo(() => {
    const fromAi = filterRepeats(ai.data?.adventures ?? [], profile.rejected)
      .filter(
        (a) =>
          !isScenicDrive({ id: a.title, title: a.title }) ||
          scenicFits(a.minutes, profile.minutes),
      )
      .map((a) => ({
      id: a.title,
      title: plainTitle(a.title),
      caption: `${a.planAhead ? "Plan this soon · " : ""}${plainLine(a.why)}`,
      firstStep: a.firstStep,
      image: photoFor(a.title, a.firstStep, a.cat),
      cat: a.cat as Category | undefined,
      planAhead: a.planAhead ?? false,
      minutes: a.minutes,
      ai: true,
    }));
    const fromList = (showSkipped ? skippedBack : fallback.filter((s) => fitsBuiltIn(s, profile.minutes))).map((s) => ({
      id: s.id,
      title: s.title,
      caption: s.caption,
      image: s.image,
      cat: s.cat,
      minutes: s.minutes,
      ...(s.needsDestination ? { needsDestination: true } : {}),
    }));
    // No photo twice in one deck: repeats become the calm teal card.
    return dedupePhotos(buildPickDeck(fromAi, fromList, showSkipped));
  }, [ai.data, fallback, skippedBack, showSkipped, profile.rejected, profile.minutes]);
  const canShowSkipped = !showSkipped && skippedBack.length > cards.length;

  const current = cards.length ? cards[i % cards.length]! : undefined;

  const firstKey = useRef(`${i}-${batch}-${k ?? ""}`);
  useEffect(() => {
    if (`${i}-${batch}-${k ?? ""}` !== firstKey.current) setFirstPaint(false);
  }, [i, batch, k]);

  const firstSrc = cards[0]?.image;
  useEffect(() => {
    if (!ready || firstCardShown) return;
    // Already answered, or no photo (calm teal card): no wait at all.
    if (readAiConsent() !== null || isCalmCard(firstSrc)) {
      setFirstCardShown(true);
      return;
    }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setFirstCardShown(true);
    };
    const img = new Image();
    img.onload = finish;
    img.onerror = finish; // a broken photo never blocks anything
    img.src = firstSrc!;
    if (img.complete) finish();
    const t = setTimeout(finish, 1500);
    return () => {
      done = true;
      clearTimeout(t);
      img.onload = null;
      img.onerror = null;
    };
  }, [ready, firstSrc, firstCardShown]);
  const carGuard =
    !!current &&
    !isScenicDrive(current) &&
    ((!!current.ai && isCarDriveStep(current.firstStep)) || !!current.needsDestination);
  const alts = useMemo(() => alternates(cards, i), [cards, i]);
  // Only groups that still have a fitting idea, THEN limit to three.
  const otherTops = otherGroupTops(cats, k, (c) =>
    rankedFor(profile, c).filter((s) => fitsBuiltIn(s, profile.minutes))[0],
  );

  // After a skip the deck is rebuilt; land on the card we chose, by ID.
  const pendingId = useRef<string | null>(null);
  useEffect(() => {
    if (pendingId.current === null) return;
    const idx = cards.findIndex((c) => c.id === pendingId.current);
    pendingId.current = null;
    setI(idx >= 0 ? idx : 0);
  }, [cards]);

  /** Jump to a card from a different lane, so each tap feels genuinely new. */
  const somethingDifferent = () => {
    if (!cards.length) return;
    setSurprised(false);
    const next = nextDifferentIndex(cards, i);
    if (current) {
      markRejected(current.id);
      // Refresh right away so skipped ideas leave this deck without a reload.
      pendingId.current = next >= 0 ? cards[next]!.id : null;
      setProfile(loadProfile());
    }
    if (next < 0) {
      setI(0);
      setBatch((b) => b + 1);
      return;
    }
    setI(next);
  };

  /** Something they wouldn't have picked themselves — a whole different lane. */
  const surpriseMe = () => {
    if (!cards.length) return;
    const next = surpriseIndex(cards, i, seen);
    if (next < 0) {
      setSeen(new Set());
      setI(0);
      setBatch((b) => b + 1);
      return;
    }
    setSeen(new Set([...seen, cards[i % cards.length]!.id, cards[next]!.id]));
    setI(next);
    setSurprised(true);
  };



  const pickTime = (t: number) => {
    const next = { ...profile, minutes: t };
    setProfile(next);
    saveProfile(next);
  };

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
      return;
    }
    navigate({ to: "/" });
  };


  return (
    <Screen>
      <AiChoiceHost />
      <TopBar title={k ? categoryLabels[k] : "Picked for you"} />

      <div className="px-5 pb-1">
        <DisclaimerButton />
      </div>

      {current ? (
        <>
          <section
            key={`${current.id}-${i}-${batch}`}
            className={cn(
              "relative mx-5 overflow-hidden rounded-3xl",
              !(firstPaint && i === 0 && batch === 0) && "animate-card-swap",
            )}
          >
            <Pic
              src={current.image}
              {...(i === 0 && batch === 0
                ? { loading: "eager" as const, fetchPriority: "high" as const }
                : {})}
              className={cn("h-64 w-full object-cover", current.id === "trivia-night" && "object-[80%_50%]")}
            />
            <div className="absolute inset-0 scrim" />
            {ai.isFetching && (
              <>
                <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
                  <Sparkles className="size-3.5 text-primary" />
                  Finding your adventure
                </span>
                <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shimmer-sweep bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />
              </>
            )}
            {surprised && !ai.isFetching && (
              <span className="absolute top-3 right-3 flex animate-pop-in items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5 text-accent" />
                Didn't see that coming
              </span>
            )}
            {current && isBreathingCueCard(current) && (
              <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 backdrop-blur-sm">
                <span className="relative flex size-5 items-center justify-center">
                  <span className="absolute inset-0 rounded-full bg-primary/30 animate-breathe" />
                  <Wind className="relative size-3.5 text-primary" />
                </span>
                <span className="text-[11px] font-semibold text-foreground">
                  Breathe
                </span>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="animate-rise-in text-xl font-semibold">
                {current.title}
              </p>
              <p
                className="mt-0.5 animate-rise-in text-xs"
                style={{ animationDelay: "70ms" }}
              >
                {current.caption}
              </p>
              <WhyChip tags={cardTags(profile, current, k)} />
            </div>
            <div className="absolute inset-x-0 top-0 h-1 bg-foreground/10">
              <div
                className="h-full grad-calm transition-[width] duration-500 ease-out"
                style={{
                  width: `${((i % Math.max(cards.length, 1)) + 1) * (100 / Math.max(cards.length, 1))}%`,
                }}
              />
            </div>
          </section>

          <div className="mt-2 flex items-center justify-between px-5">
            <div className="flex items-center gap-1.5">
              {cards.slice(0, 8).map((c, n) => (
                <span
                  key={c.id}
                  className={
                    n === i % Math.max(cards.length, 1)
                      ? "h-1.5 w-5 rounded-full bg-primary transition-all duration-300"
                      : "h-1.5 w-1.5 rounded-full bg-foreground/20 transition-all duration-300"
                  }
                />
              ))}
            </div>
            <span className="text-[11px] font-semibold text-muted-foreground">
              {(i % Math.max(cards.length, 1)) + 1} of {cards.length}
            </span>
          </div>

          {isScenicDrive(current) && (
            <div className="mt-3 px-5">
              <ActionButton
                icon={MapPin}
                onClick={() => {
                  navigate({ to: "/nearby", search: { k: "scenic" } });
                }}
              >
                FIND A VIEW NEAR ME
              </ActionButton>
            </div>
          )}

          <AltPicks
            items={alts.map((a) => ({
              id: a.card.id,
              title: a.card.title,
              image: a.card.image,
            }))}
            onPick={(id) => {
              const n = alts.find((a) => a.card.id === id)?.index;
              if (n === undefined) return;
              setSurprised(false);
              setI(n);
            }}
          />

          {current.firstStep && (
            <p
              key={`${current.id}-step`}
              className="mx-5 mt-3 animate-rise-in rounded-2xl bg-surface p-4 text-sm"
              style={{ animationDelay: "120ms" }}
            >
              <span className="text-xs font-semibold tracking-wide text-primary">
                START HERE
              </span>
              <br />
              {carGuard ? CAR_GUARD_STEP : current.firstStep}
            </p>
          )}

          <div className="mt-3 flex justify-end px-5">
            <SpeakButton
              text={[current.title, current.caption, carGuard ? CAR_GUARD_STEP : current.firstStep]
                .filter(Boolean)
                .join(". ")}
            />
          </div>

          <div className="mt-4 grid gap-2.5 px-5">
            {isScenicDrive(current) ? null : carGuard ? (
              <ActionButton
                icon={MapPin}
                onClick={() => {
                  navigate({ to: "/nearby" });
                }}
              >
                FIND A PLACE NEAR ME
              </ActionButton>
            ) : (
              <ActionButton
                icon={Check}
                onClick={() => {
                  markLiked(current.id);
                  navigate({
                    to: "/hour",
                    search: { m: profile.minutes, a: current.title },
                  });
                }}
              >
                TRY THIS
              </ActionButton>
            )}
            <ActionButton tone="warm" icon={Shuffle} onClick={somethingDifferent}>
              SOMETHING DIFFERENT
            </ActionButton>
            <ActionButton tone="quiet" icon={Sparkles} onClick={surpriseMe}>
              SURPRISE ME
            </ActionButton>


            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-1 text-sm font-medium text-muted-foreground">
              <button
                type="button"
                onClick={() => setShowTime((v) => !v)}
                className="flex min-h-11 items-center gap-1.5"
              >
                <Clock className="size-4" />
                Change my time
              </button>
              <Link to="/nearby" className="flex min-h-11 items-center gap-1.5">
                <MapPin className="size-4" />
                Places near me now
              </Link>
              <button
                type="button"
                onClick={goBack}
                className="flex min-h-11 items-center gap-1.5"
              >
                <ArrowLeft className="size-4" />
                Back
              </button>
            </div>


            {showTime && (
              <div className="flex flex-wrap justify-center gap-2">
                {timeOptions.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => pickTime(t)}
                    className={
                      t === profile.minutes
                        ? "rounded-full grad-calm px-4 py-2 text-xs font-semibold text-primary-foreground"
                        : "rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-foreground"
                    }
                  >
                    {t} min
                  </button>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <PickFallback
          minutes={profile.minutes}
          canShowSkipped={canShowSkipped}
          onShowSkipped={() => {
            setI(0);
            setShowSkipped(true);
          }}
        />
      )}

      {!current && otherTops.length > 0 && (
        <>
          <SectionTitle>Try one of these instead</SectionTitle>
          <div className="grid grid-cols-3 gap-3 px-5">
            {otherTops.map(({ c, top }) => (
              <PhotoCard
                key={c}
                to="/pick"
                search={{ k: c }}
                image={top.image}
                title={categoryLabels[c]}
              />
            ))}
          </div>
        </>
      )}

      <div className="px-5 pt-6">
        <Link
          to="/support"
          className="flex items-center gap-2.5 text-sm font-semibold text-muted-foreground"
        >
          <LifeBuoy className="size-4 text-primary" />
          Need help right now?
        </Link>
      </div>
    </Screen>
  );
}

export const PICK_FALLBACK_HEADING = "Let's try another way.";
export const PICK_FALLBACK_LINE = "No activity ideas fit right now. You still have options.";
export const PICK_BREATHING_ACTIVITY = "Box breathing";

/** After "Show ideas I skipped before", built-in only so a late AI answer can't swap the card. */
export function buildPickDeck<A, B>(fromAi: A[], fromList: B[], showSkipped: boolean): (A | B)[] {
  if (showSkipped) return fromList;
  return fromAi.length ? [...fromAi, ...fromList] : fromList;
}

function PickFallback({
  minutes,
  canShowSkipped,
  onShowSkipped,
}: {
  minutes: number;
  canShowSkipped: boolean;
  onShowSkipped: () => void;
}) {
  const navigate = useNavigate();
  const btn =
    "flex min-h-12 w-full items-center justify-center rounded-2xl bg-surface-2 px-4 text-sm font-semibold text-foreground";
  return (
    <section data-testid="pick-fallback" className="mx-5 space-y-3 rounded-3xl bg-surface p-5">
      <h2 className="font-display text-xl font-bold text-foreground">{PICK_FALLBACK_HEADING}</h2>
      <p className="text-sm text-foreground">{PICK_FALLBACK_LINE}</p>
      <button
        type="button"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl grad-calm px-4 text-sm font-semibold text-primary-foreground"
        onClick={() => navigate({ to: "/hour", search: { m: minutes, a: PICK_BREATHING_ACTIVITY } })}
      >
        <Wind className="size-4" /> Start a breathing timer · {minutes} min
      </button>
      <Link to="/support" className={btn}>Talk to someone</Link>
      <a href="tel:988" className={btn}>Call 988</a>
      <Link to="/activities" state={freePassState("/activities") as never} className={btn}>Choose another kind of activity</Link>
      {canShowSkipped && (
        <button type="button" className={btn} onClick={onShowSkipped}>
          Show ideas I skipped before
        </button>
      )}
    </section>
  );
}

/** Groups other than `k` that still have a fitting idea — filtered first, then capped at three. */
export function otherGroupTops<T>(
  all: Category[],
  k: Category | undefined,
  topFor: (c: Category) => T | undefined,
): { c: Category; top: T }[] {
  return all
    .filter((c) => c !== k && !URL_EXCLUDED_PICK_CATEGORIES.includes(c))
    .flatMap((c) => {
      const top = topFor(c);
      return top ? [{ c, top }] : [];
    })
    .slice(0, 3);
}
