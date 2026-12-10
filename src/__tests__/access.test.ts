import { beforeEach, describe, expect, it, vi } from "vitest";

const m = vi.hoisted(() => ({
  android: false,
  ios: false,
  cachedAndroid: false,
  cachedIos: false,
  checkAndroid: vi.fn(async () => false),
  checkIos: vi.fn(async () => false),
  beta: null as null | { code: string; label: string },
  revalidate: vi.fn(async (_f?: boolean) => true),
}));
vi.mock("@/lib/native", () => ({ isNativeAndroid: () => m.android, isNativeIOS: () => m.ios }));
vi.mock("@/lib/iap", () => ({ cachedPlus: () => m.cachedIos, checkEntitlement: () => m.checkIos() }));
vi.mock("@/lib/iap-android", () => ({
  cachedAndroidPlus: () => m.cachedAndroid,
  checkAndroidEntitlement: () => m.checkAndroid(),
}));
vi.mock("@/lib/beta", () => ({ getBeta: () => m.beta, revalidateBeta: (f?: boolean) => m.revalidate(f) }));

import { cachedAccess, checkAccess, TESTER_GRACE_HOURS } from "@/lib/access";

const store = new Map<string, string>();
const HOUR = 3600_000;
const TESTER = { code: "T1", label: "Tester" };
const setChecked = (hoursAgo: number) => store.set("nsh.beta.checkedAt", String(Date.now() - hoursAgo * HOUR));
const verifySucceeds = () => m.revalidate.mockImplementation(async () => { store.set("nsh.beta.checkedAt", String(Date.now() + 1)); return true; });
const verifyCannotComplete = () => m.revalidate.mockImplementation(async () => true);
const serverRevokes = () => m.revalidate.mockImplementation(async () => { m.beta = null; store.delete("nsh.beta.checkedAt"); return false; });

beforeEach(() => {
  store.clear();
  Object.assign(m, { android: false, ios: false, cachedAndroid: false, cachedIos: false, beta: null });
  m.checkAndroid.mockReset().mockResolvedValue(false);
  m.checkIos.mockReset().mockResolvedValue(false);
  m.revalidate.mockReset().mockResolvedValue(true);
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  });
});

describe("access", () => {
  it("grace period is 72 hours", () => expect(TESTER_GRACE_HOURS).toBe(72));

  it("1. website, no tester: Free", async () => {
    expect(await checkAccess()).toEqual({ level: "free", source: null, checking: false });
  });
  it("2. tester, fresh verification succeeds: Plus tester", async () => {
    m.beta = TESTER; setChecked(10); verifySucceeds();
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "tester" });
    expect(m.revalidate).toHaveBeenCalledWith(true);
  });
  it("3. tester checked 1h ago, cannot complete: Plus (grace)", async () => {
    m.beta = TESTER; setChecked(1); verifyCannotComplete();
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "tester" });
  });
  it("4. tester checked 80h ago, cannot complete: Free", async () => {
    m.beta = TESTER; setChecked(80); verifyCannotComplete();
    expect((await checkAccess()).level).toBe("free");
  });
  it("5. tester checked 80h ago, verification succeeds: Plus", async () => {
    m.beta = TESTER; setChecked(80); verifySucceeds();
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "tester" });
  });
  it("6. tester checked 1h ago, server revokes: Free", async () => {
    m.beta = TESTER; setChecked(1); serverRevokes();
    expect((await checkAccess()).level).toBe("free");
  });
  it("7. revalidate true but checkedAt unchanged and older than 72h: Free", async () => {
    m.beta = TESTER; setChecked(73); verifyCannotComplete();
    expect((await checkAccess()).level).toBe("free");
  });
  it("8. no previous check time, cannot complete: Free", async () => {
    m.beta = TESTER; verifyCannotComplete();
    expect((await checkAccess()).level).toBe("free");
  });
  it("9. cachedAccess: tester checked 1h ago gives Plus", () => {
    m.beta = TESTER; setChecked(1);
    expect(cachedAccess()).toMatchObject({ level: "plus", source: "tester" });
  });
  it("10. cachedAccess: tester checked 80h ago gives Free", () => {
    m.beta = TESTER; setChecked(80);
    expect(cachedAccess().level).toBe("free");
  });
  it("11. Android, cache true, server confirms: Plus android", async () => {
    m.android = true; m.cachedAndroid = true; m.checkAndroid.mockResolvedValue(true);
    expect(cachedAccess()).toMatchObject({ level: "plus", source: "android" });
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "android" });
  });
  it("12. Android, cache true, server says not subscribed: Free", async () => {
    m.android = true; m.cachedAndroid = true; m.checkAndroid.mockResolvedValue(false);
    expect((await checkAccess()).level).toBe("free");
  });
  it("13. iOS, checkEntitlement true: Plus ios", async () => {
    m.ios = true; m.checkIos.mockResolvedValue(true);
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "ios" });
  });
  it("14. Android subscriber who is also a tester: source android", async () => {
    m.android = true; m.checkAndroid.mockResolvedValue(true); m.beta = TESTER; setChecked(1); verifySucceeds();
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "android" });
  });
  it("15. checkAccess never throws when a check throws: Free", async () => {
    m.android = true; m.checkAndroid.mockRejectedValue(new Error("boom"));
    await expect(checkAccess()).resolves.toEqual({ level: "free", source: null, checking: false });
  });
  it("16. cachedAccess with no window (server rendering): Free", () => {
    vi.stubGlobal("window", undefined);
    m.beta = TESTER;
    expect(cachedAccess()).toEqual({ level: "free", source: null, checking: false });
  });
  it("check throws unexpectedly: last confirmed status, not Free", async () => {
    m.android = true; m.cachedAndroid = true;
    m.checkAndroid.mockRejectedValue(new Error("boom"));
    expect(await checkAccess()).toMatchObject({ level: "plus", source: "android" });
  });
});
