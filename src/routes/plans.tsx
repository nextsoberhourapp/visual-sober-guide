import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Car, CupSoda, MessageSquare, Sparkles, Timer, Trash2, Users } from "lucide-react";
import support from "@/assets/support.jpg";
import mocktailsImg from "@/assets/mocktails.jpg";
import { LinkButton, PhotoCard, Screen, SectionTitle, SpeakButton, TopBar } from "@/components/visual";
import { PlusGate } from "@/components/PlusGate";
import { usePlusAccess } from "@/lib/access";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import { buildPlanText } from "@/lib/plan-text";
import { photoFor } from "@/lib/activity-photo";
import { drinks, simpleDrinks } from "@/lib/drinks";
import { loadProfile, smsHref, type Contact } from "@/lib/profile";
import { deletePlan, listPlans, markPlanUsed, type SavedPlan } from "@/lib/saved-plans";

export const Route = createFileRoute("/plans")({
  head: () => ({
    meta: [
      { title: "My saved plans — Next Sober Hour" },
      { name: "description", content: "Open, reuse and delete the plans you saved on this phone." },
      { property: "og:title", content: "My saved plans" },
      { property: "og:description", content: "Your plans, ready for the moments that test you." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SavedPlansScreen,
});

export const SAVED_PLAN_LABEL = "My saved plan";
export const PLANS_NOTE =
  "Saved on this phone only. Deleting the app or 'Delete everything on this device' removes them.";
export const SAVE_PREVIEW = {
  title: "Save this plan",
  line: "Keep your plans ready for the moments that test you.",
};

function SavedPlansScreen() {
  const access = usePlusAccess();
  const [plans, setPlans] = useState<SavedPlan[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [person, setPerson] = useState<Contact | null>(null);
  const [native, setNative] = useState(false);

  useEffect(() => {
    setPlans(listPlans());
    setNative(isNativeAndroid() || isNativeIOS());
  }, []);

  const open = plans.find((p) => p.id === openId) ?? null;

  const onOpen = (id: string) => {
    // Person is looked up fresh each time; never stored with the plan.
    setPerson(loadProfile().contacts.find((c) => c.phone.trim().length > 0) ?? null);
    setOpenId(id);
  };
  const onDelete = (id: string) => {
    deletePlan(id);
    setOpenId(null);
    setPlans(listPlans());
  };
  const onStart = (id: string) => {
    markPlanUsed(id);
  };

  return (
    <PlansView
      plans={plans}
      open={open}
      person={person}
      plus={access.level === "plus"}
      checking={access.checking}
      native={native}
      onOpen={onOpen}
      onClose={() => setOpenId(null)}
      onDelete={onDelete}
      onStart={onStart}
    />
  );
}

export function PlansView(props: {
  plans: SavedPlan[];
  open: SavedPlan | null;
  person: Contact | null;
  plus: boolean;
  checking: boolean;
  native: boolean;
  onOpen: (id: string) => void;
  onClose: () => void;
  onDelete: (id: string) => void;
  onStart: (id: string) => void;
}) {
  const { plans, open, plus, native } = props;
  return (
    <Screen>
      <TopBar title="My saved plans" back="/blueprint" />
      <p className="px-5 pb-2 text-sm leading-relaxed text-muted-foreground">{PLANS_NOTE}</p>

      {open ? (
        <PlanDetail
          plan={open}
          person={props.person}
          onClose={props.onClose}
          onDelete={props.onDelete}
          onStart={props.onStart}
        />
      ) : plans.length === 0 ? (
        <div className="space-y-3 px-5 pt-3">
          {plus ? (
            <p className="rounded-3xl bg-surface p-5 text-base text-muted-foreground">
              No saved plans yet. Build one in Blueprint and tap Save.
            </p>
          ) : (
            <PlusGate feature="savedPlans" preview={SAVE_PREVIEW}>
              {null}
            </PlusGate>
          )}
          <LinkButton to="/blueprint" tone="quiet">
            Build a plan now, free
          </LinkButton>
        </div>
      ) : (
        <>
          {!plus && !props.checking ? (
            <p className="mx-5 mt-2 rounded-2xl bg-surface px-4 py-3 text-sm text-muted-foreground">
              Saving new plans needs Plus.{" "}
              {native ? (
                <Link to="/plus" className="font-semibold text-primary underline">
                  See Plus
                </Link>
              ) : (
                "Plus is available in the Android app."
              )}
            </p>
          ) : null}
          <ul className="grid gap-2.5 px-5 pt-3">
            {plans.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => props.onOpen(p.id)}
                  className="flex min-h-14 w-full flex-col items-start rounded-2xl bg-surface px-4 py-3 text-left"
                >
                  <span className="text-base font-semibold">{p.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {p.windowLabel} · last used {lastUsed(p.lastUsedAt)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Screen>
  );
}

function lastUsed(ts: number) {
  try {
    return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return "recently";
  }
}

function drinkImage(name: string) {
  return [...drinks, ...simpleDrinks].find((d) => d.name === name)?.image ?? mocktailsImg;
}

export function PlanDetail({
  plan,
  person,
  onClose,
  onDelete,
  onStart,
}: {
  plan: SavedPlan;
  person: Contact | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onStart: (id: string) => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const text = buildPlanText({
    windowLabel: plan.windowLabel,
    ideas: plan.ideas,
    drink: plan.drink,
    hasPerson: Boolean(person),
  });
  return (
    <>
      <SectionTitle action={<SpeakButton text={text} label="Read my plan aloud" />}>{plan.name}</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        {plan.ideas.map((i) => (
          <PhotoCard
            key={i.title}
            to="/pick"
            image={photoFor(i.title, undefined, undefined)}
            title={i.title}
            caption={i.caption}
            icon={Sparkles}
          />
        ))}
        {plan.drink ? (
          <PhotoCard
            to="/mocktails"
            image={drinkImage(plan.drink.name)}
            title={plan.drink.name}
            caption={plan.drink.build}
            icon={CupSoda}
          />
        ) : null}
        <PhotoCard to="/support" image={support} title="My person" icon={Users} />
      </div>

      <div className="mt-3 flex gap-2.5 px-5">
        {person ? (
          <a
            href={smsHref(person.phone, "Hey — can you check in on me tonight?")}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
          >
            <MessageSquare className="size-4 text-muted-foreground" /> Text my person
          </a>
        ) : (
          <Link
            to="/support"
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
          >
            <MessageSquare className="size-4 text-muted-foreground" /> Pick my person
          </Link>
        )}
      </div>
      <div className="mt-2.5 flex gap-2.5 px-5">
        <a
          href="https://m.uber.com/ul/"
          target="_blank"
          rel="noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
        >
          <Car className="size-4 text-muted-foreground" /> Uber
        </a>
        <a
          href="https://ride.lyft.com/"
          target="_blank"
          rel="noreferrer"
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
        >
          <Car className="size-4 text-muted-foreground" /> Lyft
        </a>
      </div>

      <div className="grid gap-2.5 px-5 pt-5">
        <LinkButton
          to="/hour"
          search={{ m: plan.minutes, a: SAVED_PLAN_LABEL }}
          icon={Timer}
          onClick={() => onStart(plan.id)}
        >
          Start this hour
        </LinkButton>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-surface text-sm font-semibold"
          >
            Back to my plans
          </button>
          <button
            type="button"
            aria-label={confirm ? "Tap again to delete this plan" : "Delete this plan"}
            onClick={() => (confirm ? onDelete(plan.id) : setConfirm(true))}
            className={
              confirm
                ? "flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-surface text-sm font-semibold text-destructive uppercase"
                : "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface text-sm font-semibold"
            }
          >
            {confirm ? "Sure?" : (<><Trash2 className="size-4" /> Delete</>)}
          </button>
        </div>
      </div>
    </>
  );
}
