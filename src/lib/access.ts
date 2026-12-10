// Shared Free / Plus answer. Foundation only: nothing in the app uses it yet.
// Store checks and tester checks are reused as-is from iap, iap-android and beta.
import { useEffect, useState } from "react";
import { isNativeAndroid, isNativeIOS } from "./native";
import { cachedPlus, checkEntitlement } from "./iap";
import { cachedAndroidPlus, checkAndroidEntitlement } from "./iap-android";
import { getBeta, revalidateBeta } from "./beta";

export type AccessLevel = "free" | "plus";
export type AccessSource = "android" | "ios" | "tester" | null;
export type AccessState = { level: AccessLevel; source: AccessSource; checking: boolean };

export const TESTER_GRACE_HOURS = 72;
const CHECKED_KEY = "nsh.beta.checkedAt";
const FREE: AccessState = { level: "free", source: null, checking: false };
const plus = (source: AccessSource): AccessState => ({ level: "plus", source, checking: false });

function platform(): "android" | "ios" | "web" {
  if (isNativeIOS()) return "ios";
  if (isNativeAndroid()) return "android";
  return "web";
}

function readCheckedAt(): number | null {
  try {
    const n = Number(window.localStorage.getItem(CHECKED_KEY));
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

function withinGrace(t: number | null): boolean {
  return t !== null && Date.now() - t <= TESTER_GRACE_HOURS * 3600_000;
}

export function cachedAccess(): AccessState {
  if (typeof window === "undefined") return FREE;
  try {
    const p = platform();
    if (p === "android" && cachedAndroidPlus()) return plus("android");
    if (p === "ios" && cachedPlus()) return plus("ios");
    if (getBeta() && withinGrace(readCheckedAt())) return plus("tester");
  } catch {
    /* fall through */
  }
  return FREE;
}

async function testerAccess(): Promise<boolean> {
  if (!getBeta()) return false;
  const previous = readCheckedAt();
  await revalidateBeta(true);
  if (!getBeta()) return false; // server confirmed revoked, expired or paused
  const now = readCheckedAt();
  if (now !== null && (previous === null || now > previous)) return true;
  return withinGrace(previous); // verification could not complete
}

export async function checkAccess(): Promise<AccessState> {
  if (typeof window === "undefined") return FREE;
  try {
    const p = platform();
    if (p === "android" && (await checkAndroidEntitlement())) return plus("android");
    if (p === "ios" && (await checkEntitlement())) return plus("ios");
    if (await testerAccess()) return plus("tester");
  } catch {
    return cachedAccess(); // check could not complete: keep the last confirmed status
  }
  return FREE;
}

function needsCheck(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return platform() !== "web" || getBeta() !== null;
  } catch {
    return false;
  }
}

export function usePlusAccess(): AccessState {
  const [state, setState] = useState<AccessState>(FREE);
  useEffect(() => {
    let alive = true;
    let run = 0;
    const refresh = () => {
      const id = ++run;
      checkAccess().then((s) => {
        if (alive && id === run) setState(s);
      });
    };
    const cached = cachedAccess();
    const check = needsCheck();
    setState({ ...cached, checking: check });
    if (check) refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible" && needsCheck()) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return state;
}
