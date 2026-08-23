import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Check, Shuffle, Sparkles } from "lucide-react";
import {
  ActionButton,
  AltPicks,
  LoadingMessage,
  SpeakButton,
} from "@/components/visual";
import { alternates, nextDifferentIndex, surpriseIndex } from "@/lib/deck";
import { SpiritualFlow } from "@/components/SpiritualFlow";
import { generateAdventures } from "@/lib/adventures.functions";
import {
  loadProfile,
  markLiked,
  markRejected,
  type Profile,
} from "@/lib/profile";
import { rankedFor } from "@/lib/activity-images";
import { photoFor } from "@/lib/activity-photo";
import { plainTitle, plainLine } from "@/lib/plain-title";

export type MomentAnswers = {
  minutes: number | null;
  place: string | null;
  urge: string | null;
  near: string | null;
  trigger: string | null;
  tone: string | null;
};

export default function MomentResult({
  answers,
  profile: initialProfile,
  minutes,
}: {
  answers: MomentAnswers;
  profile: Profile;
  minutes: number;
}) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [batch, setBatch] = useState(0);
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [surprised, setSurprised] = useState(false);

  const askAi = useServerFn(generateAdventures);

  const ai = useQuery({
    enabled: answers.tone !== "spiritual",
    queryKey: [
      "moment",
      batch,
      answers.minutes,
      answers.place,
      answers.urge,
      answers.near,
      answers.trigger,
      answers.tone,
    ],
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: false,
    queryFn: ({ signal }) =>
      askAi({
        data: {
          mood: profile.mood,
          energy: profile.energy,
          body: profile.body,
          minutes: answers.minutes ?? profile.minutes,
          budget: profile.budget,
          social: answers.place === "home alone" ? "alone" : profile.social,
          mobility: profile.mobility,
          spiritual: answers.tone === "spiritual" ? true : profile.spiritual,
          triggers: answers.trigger
            ? [answers.trigger, ...profile.triggers]
            : profile.triggers,
          interests: profile.interests,
          liked: profile.liked.slice(-8),
          rejected: profile.rejected.slice(-12),
          cat: null,
          place: answers.place,
          urge: answers.urge,
          alcoholNear: answers.near,
          supportTone: answers.tone,
        },
      signal,
      }),
  });

  const fallback = useMemo(() => rankedFor(profile), [profile]);

  const cards = useMemo(() => {
    const fromAi = (ai.data?.adventures ?? []).map((a) => ({
      id: a.title,
      title: plainTitle(a.title),
      why: `${a.planAhead ? "Plan this soon · " : ""}${plainLine(a.why)}`,
      firstStep: a.firstStep,
      image: photoFor(a.title, a.firstStep, a.cat),
      cat: a.cat as string | undefined,
      planAhead: a.planAhead ?? false,
    }));
    const fromList = fallback.map((s) => ({
      id: s.id,
      title: s.title,
      why: s.caption,
      firstStep: undefined as string | undefined,
      image: s.image,
      cat: s.cat as string | undefined,
      planAhead: false,
    }));
    return fromAi.length ? [...fromAi, ...fromList] : fromList;
  }, [ai.data, fallback]);

  const current = cards.length ? cards[i % cards.length]! : undefined;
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
        <SpiritualFlow
          minutes={minutes}
          onContinue={(mins) => navigate({ to: "/hour", search: { m: mins } })}
        />
      </div>
    );
  }

  return (
    <div className="mt-4">
      {current ? (
        <>
          <section className="relative mx-5 overflow-hidden rounded-3xl">
            <img
              src={current.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-64 w-full object-cover"
            />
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

          {current.firstStep && (
            <p className="mx-5 mt-3 rounded-2xl bg-surface p-4 text-sm">
              <span className="text-xs font-semibold tracking-wide text-primary">
                FIRST MOVE
              </span>
              <br />
              {current.firstStep}
            </p>
          )}

          <div className="mt-3 flex justify-end px-5">
            <SpeakButton
              text={[current.title, current.why, current.firstStep]
                .filter(Boolean)
                .join(". ")}
            />
          </div>

          <div className="mt-4 grid gap-2.5 px-5">
            <ActionButton
              icon={Check}
              onClick={() => {
                markLiked(current.id);
                navigate({ to: "/hour", search: { m: minutes } });
              }}
            >
              START THIS
            </ActionButton>
            <ActionButton
              tone="warm"
              icon={Shuffle}
              onClick={() => {
                markRejected(current.id);
                setProfile(loadProfile());
                const next = i + 1;
                if (next < cards.length) {
                  setI(next);
                  return;
                }
                setI(0);
                setBatch((b) => b + 1);
              }}
            >
              SOMETHING DIFFERENT
            </ActionButton>
          </div>
        </>
      ) : ai.isLoading ? (
        <LoadingMessage />
      ) : (
        <p className="px-5 text-sm text-muted-foreground">
          Finding something for right now…
        </p>
      )}
    </div>
  );
}
