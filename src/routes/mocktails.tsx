import { PlusRoute } from "@/components/PlusRoute";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, CupSoda, Heart, RefreshCw, Sparkles, Wand2 } from "lucide-react";
import { CALM_CARD } from "@/lib/calm-card";
import {
  ActionButton,
  Screen,
  SectionTitle,
  TopBar, Pic } from "@/components/visual";
import {
  bases,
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
  visibleDrinkFavorites,
  hourSearchForDrink,
  type Drink,
} from "@/lib/drinks";
import { loadProfile } from "@/lib/profile";
import { saveTimerDrink } from "@/lib/timer-drink";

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
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MocktailsRoute,
});

function MocktailsRoute() {
  return (
    <PlusRoute feature="drinks">
      <Mocktails />
    </PlusRoute>
  );
}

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
  const visibleFavorites = visibleDrinkFavorites(favs, trigger);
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
    saveTimerDrink(drink);
    navigate({
      to: "/hour",
      search: hourSearchForDrink(drink, loadProfile().minutes),
    });
  };

  return (
    <Screen>
      <div className="contents [&_h1]:overflow-visible [&_h1]:whitespace-normal [&_h1]:text-clip [&_h1]:leading-snug [&_header>a]:shrink-0">
        <TopBar title="Alcohol-free drink ideas" />
      </div>

      {server ? (
        <>
          <section className="mx-5 rounded-3xl bg-surface p-6">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              Show the server
            </p>
            <p className="mt-3 text-2xl leading-snug font-semibold">
              {server.server}
            </p>
            <DrinkRecipe drink={server} />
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
              <Pic src={custom.image} className="h-36 w-full object-cover" />
              <div className="p-4">
                <p className="text-lg font-semibold">{custom.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {custom.build}
                </p>
                <DrinkRecipe drink={custom} />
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
          <div className="px-5 pb-4" data-testid="trigger-toggle">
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
                  ? "flex min-h-12 w-full items-center justify-center gap-2 rounded-full grad-calm px-5 py-3.5 text-base font-semibold text-primary-foreground"
                  : "flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-trigger px-5 py-3.5 text-base font-semibold text-trigger-foreground"
              }
            >
              <CupSoda className="size-5" />
              {trigger ? "TRIGGER-SAFE MODE ON" : "DRINK-LIKE OPTIONS TRIGGER ME"}
            </button>
            <p className="mt-2 text-xs text-muted-foreground">
              {trigger
                ? "Showing simple options only. Saved for next time."
                : "Switch to simple options like tea, lemonade, juice or coffee."}
            </p>

          </div>
          <section className="relative mx-5 overflow-hidden rounded-3xl">
            <Pic src={current?.image ?? CALM_CARD} className="h-56 w-full object-cover" />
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
            <div className="bg-surface p-4">
              <p className="text-lg font-semibold">{current?.name}</p>
              <p className="mt-1 text-sm text-foreground">
                {current?.build}
              </p>
              {current && <DrinkRecipe drink={current} />}
            </div>
          </section>

          <div className="mt-4 grid grid-cols-3 gap-3 px-5">
            {trio.map((d, n) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSel(n)}
                className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl text-left"
              >
                <Pic src={d.image} className="aspect-square w-full object-cover" />
                <div className="w-full flex-1 bg-surface px-1 py-2">
                  <span className="line-clamp-2 min-h-8 text-xs leading-4 font-semibold text-foreground">
                    {d.name}
                  </span>
                </div>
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
                    className="relative flex w-32 shrink-0 flex-col overflow-hidden rounded-2xl text-left"
                  >
                    <Pic src={d.image} className="aspect-square w-full object-cover" />
                    <div className="w-full flex-1 bg-surface px-1 py-2">
                      <span className="line-clamp-2 min-h-8 text-xs leading-4 font-semibold text-foreground">
                        {d.name}
                      </span>
                    </div>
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

        </>
      )}
    </Screen>
  );
}

function DrinkRecipe({ drink }: { drink: Drink }) {
  if (!drink.ingredients?.length && !drink.steps?.length) return null;
  return (
    <section aria-label={`Recipe for ${drink.name}`} className="mt-4 text-sm leading-relaxed text-foreground">
      <h2 className="font-semibold">Recipe</h2>
      {!!drink.ingredients?.length && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {drink.ingredients.map((ingredient, index) => <li key={index}>{ingredient}</li>)}
        </ul>
      )}
      {!!drink.steps?.length && (
        <ol className="mt-3 list-decimal space-y-1 pl-5">
          {drink.steps.map((step, index) => <li key={index}>{step}</li>)}
        </ol>
      )}
    </section>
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
