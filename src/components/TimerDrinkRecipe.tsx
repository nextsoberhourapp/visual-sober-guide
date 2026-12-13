import { useEffect, useState } from "react";
import { clearTimerDrink, clearTimerDrinkAfterExit, loadTimerDrink, type TimerDrink } from "@/lib/timer-drink";

/** Independent from timer state; leaving this screen removes the temporary recipe. */
export function TimerDrinkRecipe({ activity }: { activity: string | undefined }) {
  const [drink, setDrink] = useState<TimerDrink | null>(null);
  useEffect(() => {
    setDrink(loadTimerDrink(activity));
    // A full-page exit/refresh also clears this handoff, including before a
    // person reaches Delete Everything. No changes to the privacy flow needed.
    window.addEventListener("pagehide", clearTimerDrink);
    return () => {
      window.removeEventListener("pagehide", clearTimerDrink);
      clearTimerDrinkAfterExit();
    };
  }, [activity]);
  if (!drink || drink.name !== activity) return null;
  return (
    <section aria-label="Your drink recipe" className="mx-5 mt-4 rounded-2xl bg-surface p-4 text-sm leading-relaxed text-foreground">
      <h2 className="font-semibold">Your drink recipe</h2>
      <details key={activity} className="mt-1">
        <summary className="flex min-h-12 cursor-pointer items-center font-semibold underline underline-offset-4">Show recipe</summary>
        <p className="mt-2 font-semibold">{drink.name}</p>
        {!!drink.ingredients?.length && <ul className="mt-2 list-disc space-y-1 pl-5">
          {drink.ingredients.map((ingredient, index) => <li key={index}>{ingredient}</li>)}
        </ul>}
        {!!drink.steps?.length && <ol className="mt-3 list-decimal space-y-1 pl-5">
          {drink.steps.map((step, index) => <li key={index}>{step}</li>)}
        </ol>}
      </details>
    </section>
  );
}