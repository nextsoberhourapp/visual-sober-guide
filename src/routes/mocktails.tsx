import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, CupSoda, Heart, RefreshCw, Sparkles, Wand2 } from "lucide-react";
import mocktails from "@/assets/mocktails.jpg";
import {
  ActionButton,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";
import {
  bases,
  buildAroma,
  buildDrink,
  drinks,
  finishes,
  drinkKey,
  isFavoriteDrink,
  loadFavoriteDrinks,
  toggleFavoriteDrink,
  freshAdds,
  loadDrinkTrigger,
  saveDrinkTrigger,
  simpleDrinks,
  type Drink,
} from "@/lib/drinks";
import { loadProfile } from "@/lib/profile";

export const Route = createFileRoute("/mocktails")({
  head: () => ({
    meta: [
      { title: "Alcohol-Free Drink Ideas — Order or Build Anywhere" },
      {
        name: "description",
        content:
          "Something cold and interesting in your hand — order it or build it anywhere.",
      },
      { property: "og:title", content: "Alcohol-Free Drink Ideas" },
      {
        property: "og:description",
        content: "Something cold in your hand, fast.",
      },
    ],
  }),
  component: Mocktails,
});

function Mocktails() {
  const navigate = useNavigate();
  const router = useRouter();
  const [trigger, setTrigger] = useState(false);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState(0);
  const [server, setServer] = useState<Drink | null>(null);
  const [build, setBuild] = useState(false);
  const [base, setBase] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [finish, setFinish] = useState<string | null>(null);
  const [favs, setFavs] = useState<Drink[]>([]);

  useEffect(() => {
    setTrigger(loadDrinkTrigger());
    setFavs(loadFavoriteDrinks());
  }, []);

  const toggleFav = (d: Drink) => setFavs(toggleFavoriteDrink(d));

  const list = useMemo(() => (trigger ? simpleDrinks : drinks), [trigger]);
  // Hide cocktail-style and custom favorites while simple-only mode is on.
  // The saved data is retained and reappears when the user turns off this mode.
  const visibleFavorites = trigger
    ? favs.filter((saved) => simpleDrinks.some((simple) => simple.id === saved.id))
    : favs;
  const pages = Math.max(1, Math.ceil(list.length / 3));
  const trio = list.slice(page * 3, page * 3 + 3);
  const current = trio[Math.min(sel, trio.length - 1)];

  const custom =
    base && fresh && finish ? buildDrink(base, fresh, finish) : null;

  const another = () => {
    setPage((p) => (p + 1) % pages);
    setSel(0);
    setServer(null);
  };

  const goBack = () => {
    if (server) return setServer(null);
    if (build) return setBuild(false);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
      return;
    }
    navigate({ to: "/" });
  };

  const tryThis = (drink: Drink | null | undefined) => {
    if (!drink) return;
    navigate({
      to: "/hour",
      search: { m: loadProfile().minutes, a: drink.name },
    });
  };

  return (
    <Screen>
      <TopBar title="Alcohol-free drink ideas" />

      {server ? (
        <>
          <section className="mx-5 rounded-3xl bg-surface p-6">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              Show the server
            </p>
            <p className="mt-3 text-2xl leading-snug font-semibold">
              {server.server}
            </p>
          </section>
          <div className="mt-4 grid gap-2.5 px-5">
            <ActionButton icon={Check} onClick={() => tryThis(server)}>
              TRY THIS
            </ActionButton>
            <ActionButton
              tone="quiet"
              icon={Heart}
              onClick={() => toggleFav(server)}
            >
              {isFavoriteDrink(server, favs) ? "SAVED" : "SAVE THIS DRINK"}
            </ActionButton>
            <ActionButton tone="quiet" icon={ArrowLeft} onClick={goBack}>
              BACK
            </ActionButton>
          </div>
        </>
      ) : build ? (
        <>
          <SectionTitle>1. Pick a base</SectionTitle>
          <Chips options={bases} value={base} onPick={setBase} />
          <SectionTitle>2. Add something fresh</SectionTitle>
          <Chips options={freshAdds} value={fresh} onPick={setFresh} />
          <SectionTitle>3. Pick a finish</SectionTitle>
          <Chips options={finishes} value={finish} onPick={setFinish} />

          {custom && (
            <section className="mx-5 mt-5 overflow-hidden rounded-3xl bg-surface">
              <img
                src={custom.image}
                alt=""
                loading="lazy" decoding="async"
                className="h-36 w-full object-cover"
              />
              <div className="p-4">
                <p className="text-lg font-semibold">{custom.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {custom.build}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {buildAroma(fresh!)}
                </p>
              </div>
            </section>
          )}

          <div className="mt-4 grid gap-2.5 px-5">
            {custom && (
              <>
                <ActionButton icon={Check} onClick={() => tryThis(custom)}>
                  TRY THIS
                </ActionButton>
                <ActionButton
                  tone="quiet"
                  icon={Sparkles}
                  onClick={() => setServer(custom)}
                >
                  SHOW THE SERVER
                </ActionButton>
                <ActionButton
                  tone="quiet"
                  icon={Heart}
                  onClick={() => toggleFav(custom)}
                >
                  {isFavoriteDrink(custom, favs) ? "SAVED" : "SAVE THIS DRINK"}
                </ActionButton>
              </>
            )}
            <ActionButton tone="quiet" icon={ArrowLeft} onClick={goBack}>
              BACK
            </ActionButton>
          </div>
        </>
      ) : (
        <>
          <section className="relative mx-5 overflow-hidden rounded-3xl">
            <img
              src={current?.image ?? mocktails}
              alt=""
              loading="lazy" decoding="async"
              className="h-56 w-full object-cover"
            />
            <div className="absolute inset-0 scrim" />
            {current && (
              <button
                type="button"
                aria-label={
                  isFavoriteDrink(current, favs)
                    ? "Remove from saved drinks"
                    : "Save this drink"
                }
                onClick={() => toggleFav(current)}
                className="absolute top-3 right-3 rounded-full bg-surface/80 p-2.5 backdrop-blur"
              >
                <Heart
                  className={
                    isFavoriteDrink(current, favs)
                      ? "size-5 fill-primary text-primary"
                      : "size-5 text-foreground"
                  }
                />
              </button>
            )}
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-xl font-semibold">{current?.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {current?.build}
              </p>
            </div>
          </section>

          <div className="mt-4 grid grid-cols-3 gap-3 px-5">
            {trio.map((d, n) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSel(n)}
                className="relative overflow-hidden rounded-2xl text-left"
              >
                <img
                  src={d.image}
                  alt=""
                  loading="lazy" decoding="async"
                  className="aspect-square w-full object-cover"
                />
                <div className="absolute inset-0 scrim" />
                <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-sm font-semibold">
                  {d.name}

                </span>
              </button>
            ))}
          </div>

          {visibleFavorites.length > 0 && (
            <>
              <SectionTitle>Saved drinks</SectionTitle>
              <div className="flex gap-3 overflow-x-auto px-5 pb-1">
                {visibleFavorites.map((d) => (
                  <button
                    key={drinkKey(d)}
                    type="button"
                    onClick={() => setServer(d)}
                    className="relative w-32 shrink-0 overflow-hidden rounded-2xl text-left"
                  >
                    <img
                      src={d.image}
                      alt=""
                      loading="lazy" decoding="async"
                      className="aspect-square w-full object-cover"
                    />
                    <div className="absolute inset-0 scrim" />
                    <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-sm font-semibold">
                      {d.name}

                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="mt-4 grid gap-2.5 px-5">
            <ActionButton icon={Check} onClick={() => tryThis(current)}>
              TRY THIS
            </ActionButton>
            <ActionButton
              tone="quiet"
              icon={Sparkles}
              onClick={() => current && setServer(current)}
            >
              SHOW THE SERVER
            </ActionButton>
            <div className="grid grid-cols-2 gap-2.5">
              <ActionButton tone="quiet" icon={RefreshCw} onClick={another}>
                SHOW ME ANOTHER
              </ActionButton>
              <ActionButton
                tone="warm"
                icon={Wand2}
                onClick={() => setBuild(true)}
              >
                BUILD MY OWN DRINK
              </ActionButton>
            </div>
            <ActionButton tone="quiet" icon={ArrowLeft} onClick={goBack}>
              BACK
            </ActionButton>
          </div>

          <div className="px-5 pt-5">
            <button
              type="button"
              onClick={() => {
                const v = !trigger;
                setTrigger(v);
                saveDrinkTrigger(v);
                setPage(0);
                setSel(0);
              }}
              className={
                trigger
                  ? "flex w-full items-center gap-2 rounded-2xl grad-calm px-4 py-3 text-xs font-semibold text-primary-foreground"
                  : "flex w-full items-center gap-2 rounded-2xl bg-surface-2 px-4 py-3 text-xs font-semibold text-foreground"
              }
            >
              <CupSoda className="size-4" />
              {trigger ? "TRIGGER-SAFE MODE ON" : "DRINK-LIKE OPTIONS TRIGGER ME"}
            </button>
            <p className="mt-2 text-xs text-muted-foreground">
              {trigger
                ? "Showing simple options only. Saved for next time."
                : "Switch to simple options like tea, lemonade, juice or coffee."}
            </p>

          </div>
        </>
      )}
    </Screen>
  );
}

function Chips({
  options,
  value,
  onPick,
}: {
  options: readonly string[];
  value: string | null;
  onPick: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 px-5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onPick(o)}
          className={
            o === value
              ? "rounded-full grad-calm px-4 py-2 text-xs font-semibold text-primary-foreground"
              : "rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold text-foreground"
          }
        >
          {o}
        </button>
      ))}
    </div>
  );
}
