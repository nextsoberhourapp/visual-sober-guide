import { verifyTesterCode } from "./beta.functions";

const KEY = "nsh.beta";

export type BetaAccess = { code: string; label: string };

export function getBeta(): BetaAccess | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BetaAccess;
    return parsed?.code ? parsed : null;
  } catch {
    return null;
  }
}

export function isBetaTester(): boolean {
  return getBeta() !== null;
}

export function saveBeta(access: BetaAccess) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(access));
  } catch {
    /* ignore */
  }
}

export function clearBeta() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
    window.localStorage.removeItem("nsh.beta.checkedAt");
  } catch {
    /* ignore */
  }
}

const CHECKED_KEY = "nsh.beta.checkedAt";
const RECHECK_MS = 30 * 60 * 1000;

/**
 * Re-check tester access on app open; drops it when revoked, paused or expired.
 * Throttled to once every 30 minutes so a refresh doesn't re-verify each time.
 * Pass `force` when claiming a code, where the check must happen now.
 */
export async function revalidateBeta(force = false): Promise<boolean> {
  const current = getBeta();
  if (!current) return false;
  if (!force && typeof window !== "undefined") {
    try {
      const last = Number(window.localStorage.getItem(CHECKED_KEY) ?? 0);
      if (last && Date.now() - last < RECHECK_MS) return true;
    } catch {
      /* storage blocked: fall through and verify */
    }
  }
  try {
    const result = await verifyTesterCode({ data: { code: current.code } });
    if (!result.ok) {
      clearBeta();
      return false;
    }
    saveBeta({ code: current.code, label: result.label });
    try {
      window.localStorage.setItem(CHECKED_KEY, String(Date.now()));
    } catch {
      /* ignore */
    }
    return true;
  } catch {
    // Offline or server hiccup: keep existing access, do not lock a tester out.
    return true;
  }
}

