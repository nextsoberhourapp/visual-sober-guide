import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  RefreshCw,
  Shuffle,
  LifeBuoy,
  Car,
  Sparkles,
  Clock,
  MapPin,
  ArrowLeft,

} from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import {
  ActionButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import { generateAdventures } from "@/lib/adventures.functions";
import {
  categoryImages,
  categoryLabels,
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  rankedFor,
  saveProfile,
  timeOptions,
  whyLine,

  type Category,
  type Profile,
} from "@/lib/profile";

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
  validateSearch: (search: Record<string, unknown>) => {
    const k = String(search["k"] ?? "");
    return { k: (cats as string[]).includes(k) ? (k as Category) : undefined };
  },
  head: () => ({
    meta: [
      { title: "Picked For You — Your Next Sober Step" },
      {
        name: "description",
        content:
          "One personalized suggestion at a time, based on your mood, energy, time and what you already like.",
      },
      { property: "og:title", content: "Picked For You" },
      { property: "og:description", content: "Try this, or show me another." },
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
};

function Pick() {
  const { k } = Route.useSearch();
  const navigate = useNavigate();
  const router = useRouter();
  const [page, setPage] = useState(0);
  const [showTime, setShowTime] = useState(false);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [ready, setReady] = useState(false);
  const [i, setI] = useState(0);
  const [batch, setBatch] = useState(0);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    setProfile(loadProfile());
    setReady(true);
  }, []);

  useEffect(() => {
    setI(0);
    setPage(0);
    setChoosing(false);
  }, [k]);

  const askAi = useServerFn(generateAdventures);

  const ai = useQuery({
    enabled: ready,
    queryKey: [
      "adventures",
      k ?? "any",
      batch,
      profile.mood,
      profile.energy,
      profile.body,
      profile.minutes,
      profile.budget,
      profile.social,
      profile.mobility,
      profile.spiritual,
      profile.interests.join(","),
      profile.rejected.length,
      profile.liked.length,
    ],
    staleTime: 5 * 60 * 1000,
    retry: false,
    queryFn: () =>
      askAi({
        data: {
          mood: profile.mood,
          energy: profile.energy,
          body: profile.body,
          minutes: profile.minutes,
          budget: profile.budget,
          social: profile.social,
          mobility: profile.mobility,
          spiritual: profile.spiritual,
          triggers: profile.triggers,
          interests: profile.interests,
          liked: profile.liked.slice(-8),
          rejected: profile.rejected.slice(-12),
          cat: k ?? null,
        },
      }),
  });

  const fallback = useMemo(() => rankedFor(profile, k), [profile, k]);

  const cards: Card[] = useMemo(() => {
    const fromAi = (ai.data?.adventures ?? []).map((a) => ({
      id: a.title,
      title: a.title,
      caption: a.why,
      firstStep: a.firstStep,
      image: categoryImages[a.cat] ?? categoryImages.outside,
    }));
    const fromList = fallback.map((s) => ({
      id: s.id,
      title: s.title,
      caption: s.caption,
      image: s.image,
    }));
    return fromAi.length ? [...fromAi, ...fromList] : fromList;
  }, [ai.data, fallback]);

  const current = cards.length ? cards[i % cards.length]! : undefined;
  const others = cats.filter((c) => c !== k).slice(0, 3);

  const showAnother = () => {
    if (!cards.length) return;
    const next = (i + 1) % cards.length;
    setI(next);
    setPage(Math.floor(next / 3));
  };

  const moreOptions = () => {
    const pages = Math.max(1, Math.ceil(cards.length / 3));
    const next = (page + 1) % pages;
    setPage(next);
    if (next === 0) setBatch((b) => b + 1);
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

  const options = cards.slice(page * 3, page * 3 + 3);

  return (
    <Screen>
      <TopBar title={k ? categoryLabels[k] : "Picked for you"} />

      {current ? (
        <>
          <section className="relative mx-5 overflow-hidden rounded-3xl">
            <img
              src={current.image}
              alt=""
              loading="lazy"
              className="h-64 w-full object-cover"
            />
            <div className="absolute inset-0 scrim" />
            {ai.isFetching && (
              <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-sm">
                <Sparkles className="size-3.5 animate-pulse text-primary" />
                Finding your adventure
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-xl font-semibold">{current.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {current.caption}
              </p>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                <Sparkles className="size-3.5 shrink-0" />
                {whyLine(profile, k ? { cat: k } : undefined)}
              </p>
            </div>
          </section>


          {current.firstStep && (
            <p className="mx-5 mt-3 rounded-2xl bg-surface p-4 text-sm">
              <span className="text-xs font-semibold tracking-wide text-primary">
                START HERE
              </span>
              <br />
              {current.firstStep}
            </p>
          )}

          <div className="mt-4 grid gap-2.5 px-5">
            <ActionButton
              icon={Check}
              onClick={() => {
                markLiked(current.id);
                navigate({
                  to: "/hour",
                  search: { m: profile.minutes },
                });
              }}
            >
              TRY THIS
            </ActionButton>
            <div className="grid grid-cols-2 gap-2.5">
              <ActionButton tone="quiet" icon={RefreshCw} onClick={showAnother}>
                SHOW ME ANOTHER
              </ActionButton>
              <ActionButton
                tone="warm"
                icon={Shuffle}
                onClick={() => {
                  markRejected(current.id);
                  setProfile(loadProfile());
                  setI(0);
                  setPage(0);
                  setBatch((b) => b + 1);
                  setChoosing(true);
                }}
              >
                SURPRISE ME
              </ActionButton>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <ActionButton
                tone="quiet"
                icon={Clock}
                onClick={() => setShowTime((v) => !v)}
              >
                CHANGE TIME
              </ActionButton>
              <ActionButton tone="quiet" icon={ArrowLeft} onClick={goBack}>
                BACK
              </ActionButton>
            </div>
            {showTime && (
              <div className="flex flex-wrap gap-2">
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
            <Link
              to="/nearby"
              className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
            >
              <MapPin className="size-5 text-primary" />
              Real places near me
            </Link>

          </div>

          {options.length > 1 && (
            <>
              <SectionTitle
                action={
                  <button
                    type="button"
                    onClick={moreOptions}
                    className="text-xs font-semibold tracking-wide text-primary uppercase"
                  >
                    More options
                  </button>
                }
              >
                Your picks
              </SectionTitle>
              <div className="grid grid-cols-3 gap-3 px-5">
                {options.map((c, n) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setI(page * 3 + n)}
                    className="relative overflow-hidden rounded-2xl text-left"
                  >
                    <img
                      src={c.image}
                      alt=""
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                    <div className="absolute inset-0 scrim" />
                    <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-[11px] font-semibold">
                      {c.title}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <p className="px-5 text-sm text-muted-foreground">
          Pick a different kind of thing below.
        </p>
      )}

      {(choosing || !current) && (
        <>
          <SectionTitle>Try one of these instead</SectionTitle>
          <div className="grid grid-cols-3 gap-3 px-5">
            {others.map((c) => {
              const top = rankedFor(profile, c)[0];
              return top ? (
                <PhotoCard
                  key={c}
                  to="/pick"
                  search={{ k: c }}
                  image={top.image}
                  title={categoryLabels[c]}
                />
              ) : null;
            })}
          </div>
        </>
      )}

      <SectionTitle>Urge getting stronger?</SectionTitle>
      <div className="grid gap-2.5 px-5">
        <Link
          to="/support"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          <LifeBuoy className="size-5 text-primary" />
          Talk to your person
        </Link>
        <Link
          to="/leave"
          className="flex items-center gap-3 rounded-2xl bg-surface p-4 text-sm font-semibold"
        >
          <Car className="size-5 text-accent" />
          Safe ride or exit
        </Link>
      </div>
    </Screen>
  );
}
