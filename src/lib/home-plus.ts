// Home's single Plus display state. Reads the shared check once; never changes access logic.
import { createContext, useEffect, useState } from "react";
import { usePlusAccess, type AccessState } from "./access";

export type HomePlusDisplay = "neutral" | "plus" | "free";

/** Neutral until mounted and the first check has finished, even with a cached Plus status. */
export function homePlusDisplay(mounted: boolean, a: AccessState): HomePlusDisplay {
  if (!mounted || a.checking) return "neutral";
  return a.level === "plus" ? "plus" : "free";
}

/** Passes Home's one display state to nested cards (Dating & confidence). */
export const HomePlusContext = createContext<HomePlusDisplay>("free");

export function useHomePlusDisplay(): HomePlusDisplay {
  const access = usePlusAccess();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return homePlusDisplay(mounted, access);
}
