import { Suspense, lazy, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Check, Clock, Heart, MapPin, Phone, RotateCcw, Shuffle, Sparkles, Wind } from "lucide-react";
import {
  ActionButton,
  AltPicks,
  LoadingMessage,
  SpeakButton, Pic } from "@/components/visual";
import { alternates, nextDifferentIndex, surpriseIndex } from "@/lib/deck";
import { generateAdventures } from "@/lib/adventures.functions";
import { AiChoiceHost } from "@/components/AiChoiceSheet";
import { aiStaleTime, AI_OFF, useAiConsent, withAiConsent } from "@/lib/ai-consent";
import { buildAdventuresRequest, filterRepeats } from "@/lib/ai-payload";
import {
  loadProfile,
  markLiked,
  markRejected,
  type Profile,
} from "@/lib/profile";
import { rankedFor } from "@/lib/activity-images";
import { photoFor } from "@/lib/activity-photo";
import { dedupePhotos } from "@/lib/dedupe-photos";
import { plainTitle, plainLine } from "@/lib/plain-title";
import {
  CAR_GUARD_STEP,
  SCENIC_GUARD_STEP,
  fitsBuiltIn,
  isCarDriveStep,
  isScenicDrive,
  momentAiFits,
} from "@/lib/scenic";

const SpiritualFlow = lazy(() => import("@/components/SpiritualFlow").then((m) => ({ default: m.SpiritualFlow })));

export type MomentAnswers = {
  minutes: number | null;
  place: string | null;
  urge: string | null;
  near: string | null;
  trigger: string | null;
  tone: string | null;
};

/** Deck order: AI first, then built-in. With skipped ideas opted back in, built-in only, so a late AI answer can't replace the card being read. */
export function buildMomentDeck<T>(fromAi: T[], fromList: T[], showSkipped: boolean): T[] {
  if (showSkipped) return fromList;
  return fromAi.length ? [...fromAi, ...fromList] : fromList;
}

export const FALLBACK_HEADING = "Let's try another way.";
export const FALLBACK_LINE = "No activity ideas fit right now. You still have options.";
export const BREATHING_ACTIVITY = "Box breathing";

export default function MomentResult({
  answers,
  profile: initialProfile,
  minutes,
  onChangeTime,
}: {
  answers: MomentAnswers;
  profile: Profile;
  minutes: number;
  onChangeTime?: () => void;
}) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [batch, setBatch] = useState(0);
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [surprised, setSurprised] = useState(false);
  // This visit only; the saved skip list is never changed.
  const [showSkipped, setShowSkipped] = useState(false);

  const askAi = useServerFn(generateAdventures);
  const { aiKey } = useAiConsent();

  const ai = useQuery({
    enabled: answers.tone !== "spiritual",
    queryKey: [
      "moment",
      aiKey,
      batch,
      answers.minutes,
      answers.place,
      answers.urge,
      answers.near,
      answers.trigger,
      answers.tone,
    ],
    staleTime: aiStaleTime(30 * 60 * 1000),
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      withAiConsent(
        signal,
        () =>
          askAi({
            data: buildAdventuresRequest(profile, {
              minutes: answers.minutes ?? profile.minutes,
              social: answers.place === "home alone" ? "alone" : profile.social,
              extraTrigger: answers.trigger,
              place: answers.place,
              urge: answers.urge,
              alcoholNear: answers.near,
              supportTone: answers.tone,
            }),
            signal,
          }),
        { adventures: [], error: AI_OFF },
      ),
  });

  const fallback = useMemo(
    () => rankedFor(profile).filter((s) => fitsBuiltIn(s, minutes)),
    [profile, minutes],
  );
  // Same rules (time, seated, retired) — only the skip list is ignored.
  const skippedBack = useMemo(
    () => rankedFor({ ...profile, rejected: [] }).filter((s) => fitsBuiltIn(s, minutes)),
    [profile, minutes],
  );

  const cards = useMemo(() => {
    const fromAi = filterRepeats(ai.data?.adventures ?? [], profile.rejected)
      .filter((a) => momentAiFits(a, minutes))
      .map((a) => ({
      id: a.title,
      title: plainTitle(a.title),
      why: `${a.planAhead ? "Plan this soon · " : ""}${plainLine(a.why)}`,
      firstStep: a.firstStep,
      image: photoFor(a.title, a.firstStep, a.cat),
      cat: a.cat as string | undefined,
      planAhead: a.planAhead ?? false,
      minutes: a.minutes as number | undefined,
      ai: true,
      needsDestination: false,
    }));
    const fromList = (showSkipped ? skippedBack : fallback).map((s) => ({
      id: s.id,
      title: s.title,
      why: s.caption,
      firstStep: undefined as string | undefined,
      image: s.image,
      cat: s.cat as string | undefined,
      planAhead: false,
      minutes: s.minutes as number | undefined,
      ai: false,
      needsDestination: !!s.needsDestination,
    }));
    // No photo twice in one deck: repeats become the calm teal card.
    return dedupePhotos(buildMomentDeck(fromAi, fromList, showSkipped));
  }, [ai.data, fallback, skippedBack, showSkipped, profile.rejected, minutes]);
  const canShowSkipped = !showSkipped && skippedBack.length > fallback.length;

  const current = cards.length ? cards[i % cards.length]! : undefined;
  const scenic = !!current && isScenicDrive(current);
  const carGuard =
    !!current &&
    ((current.ai && !scenic && isCarDriveStep(current.firstStep)) || (!scenic && current.needsDestination));
  const firstMove = !current
    ? undefined
    : scenic
      ? SCENIC_GUARD_STEP
      : carGuard
        ? CAR_GUARD_STEP
        : current.firstStep;
  const alts = useMemo(() => alternates(cards, i), [cards, i]);

  const somethingDifferent = () => {
    if (!cards.length || !current) return;
    markRejected(current.id);
    setProfile(loadProfile());
    setSurprised(false);
    const next = nextDifferentIndex(cards, i);
    if (next < 0) {
      setI(0);
      setBatch((b) => b + 1);
      return;
    }
    setI(next);
  };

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

  if (answers.tone === "spiritual") {
    return (
      <div className="mt-5">
        <Suspense fallback={<LoadingMessage />}>
          <SpiritualFlow
            minutes={minutes}
            onContinue={(mins) =>
              navigate({ to: "/hour", search: { m: mins, a: "Spiritual practice" } })
            }
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <AiChoiceHost />
      {current ? (
        <>
          <section className="relative mx-5 overflow-hidden rounded-3xl">
            <Pic src={current.image} className="h-64 w-full object-cover" />
            <div className="absolute inset-0 scrim-warm" />
            {ai.isFetching && (
              <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5 text-primary" />
                Building your adventure
              </span>
            )}
            {surprised && !ai.isFetching && (
              <span className="absolute top-3 right-3 flex animate-pop-in items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5 text-accent" />
                Didn't see that coming
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                Your {minutes} min adventure
              </p>
              <h1 className="mt-1 text-2xl leading-tight font-semibold">
                {current.title}
              </h1>
              <p className="mt-1 text-xs text-muted-foreground">{current.why}</p>
            </div>
          </section>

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

          {firstMove && (
            <p className="mx-5 mt-3 rounded-2xl bg-surface p-4 text-sm">
              <span className="text-xs font-semibold tracking-wide text-primary">
                FIRST MOVE
              </span>
              <br />
              {firstMove}
            </p>
          )}

          <div className="mt-3 flex justify-end px-5">
            <SpeakButton
              text={[current.title, current.why, firstMove]
                .filter(Boolean)
                .join(". ")}
            />
          </div>

          <div className="mt-4 grid gap-2.5 px-5">
            {scenic ? (
              <ActionButton
                icon={MapPin}
                onClick={() => {
                  navigate({ to: "/nearby", search: { k: "scenic" } });
                }}
              >
                FIND A VIEW NEAR ME
              </ActionButton>
            ) : carGuard ? (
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
                  navigate({ to: "/hour", search: { m: minutes, a: current.title } });
                }}
              >
                START THIS
              </ActionButton>
            )}
            <ActionButton tone="warm" icon={Shuffle} onClick={somethingDifferent}>
              SOMETHING DIFFERENT
            </ActionButton>
            <ActionButton tone="quiet" icon={Sparkles} onClick={surpriseMe}>
              SURPRISE ME
            </ActionButton>
          </div>
        </>
      ) : (
        <section className="mx-5 rounded-3xl bg-surface p-5" data-testid="moment-fallback">
          {ai.isFetching && (
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold">
              <Sparkles className="size-3.5 text-primary" />
              Building your adventure
            </span>
          )}
          <h1 className="text-2xl leading-tight font-semibold">{FALLBACK_HEADING}</h1>
          <p className="mt-1 text-sm">{FALLBACK_LINE}</p>
          <div className="mt-4 grid gap-2.5">
            <ActionButton
              icon={Wind}
              onClick={() => navigate({ to: "/hour", search: { m: minutes, a: BREATHING_ACTIVITY } })}
            >
              Start a breathing timer · {minutes} min
            </ActionButton>
            <ActionButton tone="warm" icon={Heart} onClick={() => navigate({ to: "/support" })}>
              Talk to someone
            </ActionButton>
            <a
              href="tel:988"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-surface-2 px-5 py-3.5 text-base font-semibold text-foreground"
            >
              <Phone className="size-5" />
              Call 988
            </a>
            {onChangeTime && (
              <ActionButton tone="quiet" icon={Clock} onClick={onChangeTime}>
                Change time
              </ActionButton>
            )}
            {canShowSkipped && (
              <ActionButton
                tone="quiet"
                icon={RotateCcw}
                onClick={() => {
                  setI(0);
                  setShowSkipped(true);
                }}
              >
                Show ideas I skipped before
              </ActionButton>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
