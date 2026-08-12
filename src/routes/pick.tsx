import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Check, RefreshCw, Shuffle, LifeBuoy, Car } from "lucide-react";
import {
  ActionButton,
  PhotoCard,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import {
  categoryLabels,
  defaultProfile,
  loadProfile,
  markLiked,
  markRejected,
  rankedFor,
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

function Pick() {
  const { k } = Route.useSearch();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [i, setI] = useState(0);
  const [choosing, setChoosing] = useState(false);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  useEffect(() => {
    setI(0);
    setChoosing(false);
  }, [k]);

  const list = useMemo(() => rankedFor(profile, k), [profile, k]);
  const current = list.length ? list[i % list.length]! : undefined;

  const others = cats.filter((c) => c !== k).slice(0, 3);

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
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-xl font-semibold">{current.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {current.caption}
              </p>
            </div>
          </section>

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
              <ActionButton
                tone="quiet"
                icon={RefreshCw}
                onClick={() => setI((n) => n + 1)}
              >
                SHOW ME ANOTHER
              </ActionButton>
              <ActionButton
                tone="warm"
                icon={Shuffle}
                onClick={() => {
                  markRejected(current.id);
                  setProfile(loadProfile());
                  setChoosing(true);
                }}
              >
                SOMETHING DIFFERENT
              </ActionButton>
            </div>
          </div>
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
