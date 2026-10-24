import { afterEach, describe, expect, it, vi } from "vitest";
import { checkOwnerPassword } from "@/lib/owner-signin.server";
import { LIMITS } from "@/lib/rate-limit-core";
import type { Hit } from "@/lib/rate-limit.server";

const SECRET = "test-secret-value";
const PASSWORD = "Correct-Horse-42";
const IP = "203.0.113.77";
const headers = () => new Headers({ "cf-connecting-ip": IP });
const now = new Date("2026-10-24T12:00:00Z");

/** In-memory counter standing in for the shared database counter. */
function memoryHit() {
  const rows = new Map<string, number>();
  const hit: Hit = async (bucket) => {
    const n = (rows.get(bucket) ?? 0) + 1;
    rows.set(bucket, n);
    return n;
  };
  return { hit, rows };
}

afterEach(() => vi.restoreAllMocks());

describe("owner sign-in", () => {
  it("uses the agreed admin limits", () => {
    expect(LIMITS.admin.minute).toBe(5);
    expect(LIMITS.admin.day).toBe(20);
  });

  it("150 failed attempts from other visitors don't lock out the owner", async () => {
    const { hit } = memoryHit();
    for (let i = 0; i < 150; i++) {
      const h = new Headers({ "cf-connecting-ip": `198.51.100.${i % 250}` });
      // spread across many addresses so no single visitor hits its own limit early
      await checkOwnerPassword("wrong", h, { expected: PASSWORD, secret: SECRET, hit, now });
    }
    expect(
      await checkOwnerPassword(PASSWORD, headers(), { expected: PASSWORD, secret: SECRET, hit, now }),
    ).toBe("ok");
  });

  it("accepts the correct password", async () => {
    const { hit } = memoryHit();
    expect(
      await checkOwnerPassword(PASSWORD, headers(), { expected: PASSWORD, secret: SECRET, hit, now }),
    ).toBe("ok");
  });

  it("rejects a wrong password generically", async () => {
    const { hit } = memoryHit();
    expect(
      await checkOwnerPassword("nope", headers(), { expected: PASSWORD, secret: SECRET, hit, now }),
    ).toBe("fail");
  });

  it("limits after 5 attempts in a minute, and the correct password can't bypass it", async () => {
    const { hit } = memoryHit();
    const opts = { expected: PASSWORD, secret: SECRET, hit, now };
    for (let i = 0; i < 5; i++) {
      expect(await checkOwnerPassword("wrong", headers(), opts)).toBe("fail");
    }
    expect(await checkOwnerPassword(PASSWORD, headers(), opts)).toBe("fail");
  });

  it("fails closed when the counter errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const hit: Hit = async () => {
      throw new Error("db down");
    };
    expect(
      await checkOwnerPassword(PASSWORD, headers(), { expected: PASSWORD, secret: SECRET, hit, now }),
    ).toBe("fail");
  });

  it("fails closed when the limiter secret is missing", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { hit } = memoryHit();
    expect(
      await checkOwnerPassword(PASSWORD, headers(), { expected: PASSWORD, secret: undefined, hit, now }),
    ).toBe("fail");
  });

  it("never puts the password or raw IP in storage or logs", async () => {
    const logs: string[] = [];
    for (const k of ["log", "error", "warn", "info"] as const) {
      vi.spyOn(console, k).mockImplementation((...a: unknown[]) => {
        logs.push(a.map(String).join(" "));
      });
    }
    const { hit, rows } = memoryHit();
    const opts = { expected: PASSWORD, secret: SECRET, hit, now };
    for (let i = 0; i < 7; i++) await checkOwnerPassword(PASSWORD, headers(), opts);
    await checkOwnerPassword(PASSWORD, headers(), { ...opts, hit: async () => { throw new Error("x"); } });
    const stored = [...rows.keys()].join("\n");
    expect(rows.size).toBeGreaterThan(0);
    for (const text of [stored, logs.join("\n")]) {
      expect(text).not.toContain(PASSWORD);
      expect(text).not.toContain(IP);
    }
  });
});
