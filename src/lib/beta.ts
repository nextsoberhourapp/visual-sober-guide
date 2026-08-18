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
  } catch {
    /* ignore */
  }
}

/** Re-check tester access on app open; drops it when revoked, paused or expired. */
export async function revalidateBeta(): Promise<boolean> {
  const current = getBeta();
  if (!current) return false;
  try {
    const result = await verifyTesterCode({ data: { code: current.code } });
    if (!result.ok) {
      clearBeta();
      return false;
    }
    saveBeta({ code: current.code, label: result.label });
    return true;
  } catch {
    // Offline or server hiccup: keep existing access, do not lock a tester out.
    return true;
  }
}
