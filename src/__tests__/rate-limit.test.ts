import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ALLOWED_ORIGINS,
  LIMITS,
  bucketsFor,
  checkOrigin,
  clientIpFromHeaders,
  normalizeIp,
  type LimitKind,
} from "@/lib/rate-limit-core";
import { checkRateLimitFor, clientId } from "@/lib/rate-limit.server";
import { NearbyInput } from "@/lib/nearby.functions";
import { handleVoice } from "@/lib/voice-route.server";
import { chunkForSpeech } from "@/lib/voice";

const SECRET = "test-secret-value";
const IP = "203.0.113.77";
const IP6 = "2001:db8:a:b:1:2:3:4";
const kinds: LimitKind[] = ["ai", "voice", "ms", "md"];

function h(init: Record<string, string> = {}) {
  return new Headers(init);
}

afterEach(() => vi.restoreAllMocks());

describe("IP handling", () => {
  it("keeps IPv4 as given and rejects invalid values", () => {
    expect(normalizeIp("203.0.113.7")).toBe("203.0.113.7");
    expect(normalizeIp("999.1.1.1")).toBeNull();
    expect(normalizeIp("not-an-ip")).toBeNull();
    expect(normalizeIp("")).toBeNull();
  });

  it("groups IPv6 by /64", () => {
    expect(normalizeIp(IP6)).toBe("2001:0db8:000a:000b::/64");
    expect(normalizeIp("2001:db8:a:b:ffff::1")).toBe(normalizeIp(IP6));
    expect(normalizeIp("2001:db8:a:c::1")).not.toBe(normalizeIp(IP6));
  });

  it("normalizes shorthand, IPv4 tail and zone forms the same", () => {
    const full = normalizeIp("2001:0db8:000a:000b:0000:0000:0000:0001");
    expect(normalizeIp("2001:db8:a:b::1")).toBe(full);
    expect(normalizeIp("2001:db8:a:b::1%eth0")).toBe(full);
    expect(normalizeIp("2001:db8:a:b::1.2.3.4")).toBe(full);
  });

  it("never trusts X-Forwarded-For or X-Real-IP", () => {
    expect(clientIpFromHeaders(h({ "x-forwarded-for": IP, "x-real-ip": IP }))).toBeNull();
    expect(clientIpFromHeaders(h({ "cf-connecting-ip": IP }))).toBe(IP);
  });

  it("id is stable within a UTC day, changes across days, never contains the IP", () => {
    const a = clientId(SECRET, IP, new Date("2026-10-24T00:00:00Z"));
    const b = clientId(SECRET, IP, new Date("2026-10-24T23:59:59Z"));
    const c = clientId(SECRET, IP, new Date("2026-10-25T00:00:00Z"));
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(a).toBe(b);
    expect(c).not.toBe(a);
    expect(a).not.toContain(IP);
  });
});

describe("buckets and limits", () => {
  it("uses the approved limits", () => {
    expect(LIMITS).toEqual({
      ai: { minute: 10, day: 150, global: 3000 },
      admin: { minute: 5, day: 20, global: 0 },
      voice: { minute: 30, day: 400, global: 6000 },
      ms: { minute: 10, day: 100, global: 2000 },
      md: { minute: 90, day: 800, global: 8000 },
    });
  });

  it("minute, day and global buckets never collide at midnight UTC", () => {
    const id = clientId(SECRET, IP, new Date("2026-10-24T00:00:00Z"));
    const all = kinds.flatMap((k) => bucketsFor(k, id).map((b) => b.name));
    expect(new Set(all).size).toBe(all.length);
    const unknown = kinds.flatMap((k) => bucketsFor(k, null).map((b) => b.name));
    expect(new Set(unknown).size).toBe(unknown.length);
    for (const k of kinds) {
      const [m, d, g] = bucketsFor(k, id);
      expect(m!.name).toBe(`${k}:m:${id}`);
      expect(d!.name).toBe(`${k}:d:${id}`);
      if (k === "admin") expect(g).toBeUndefined();
      else expect(g!.name).toBe(`${k}:g`);
    }
  });

  it("owner sign-in has only per-client buckets (no shared lockout bucket)", () => {
    expect(bucketsFor("admin", "abc").map((b) => b.name)).toEqual(["admin:m:abc", "admin:d:abc"]);
  });

  it("covers a full saved-spots batch (40) opened twice in a minute", () => {
    expect(LIMITS.md.minute).toBeGreaterThanOrEqual(80);
  });
});

describe("origins", () => {
  it("allows exact project origins only", () => {
    for (const o of ALLOWED_ORIGINS) expect(checkOrigin(h({ origin: o }), false)).toBe("allow");
    expect(checkOrigin(h({ origin: "https://www.nextsoberhourapp.com" }), false)).toBe("allow");
    for (const bad of [
      "https://id-preview--00000000-0000-0000-0000-000000000000.lovable.app",
      "https://evil.lovable.app",
      "https://evil.example",
      "https://www.nextsoberhourapp.com.evil.example",
    ]) {
      expect(checkOrigin(h({ origin: bad }), false)).toBe("reject");
    }
  });

  it("falls back to Referer and lets missing headers through", () => {
    expect(checkOrigin(h({ referer: "https://nextsoberhourapp.com/hour" }), false)).toBe("allow");
    expect(checkOrigin(h({ referer: "https://evil.example/x" }), false)).toBe("reject");
    expect(checkOrigin(h(), false)).toBe("allow");
  });

  it("allows localhost only in development", () => {
    expect(checkOrigin(h({ origin: "http://localhost:8080" }), false)).toBe("reject");
    expect(checkOrigin(h({ origin: "http://localhost:8080" }), true)).toBe("allow");
  });

  it("allows the exact Samsung Preview origin and nothing similar", () => {
    const P = "https://preview--visual-sober-guide.lovable.app";
    expect(checkOrigin(h({ origin: P }), false)).toBe("allow");
    expect(checkOrigin(h({ referer: `${P}/hour` }), false)).toBe("allow");
    for (const bad of [
      "http://preview--visual-sober-guide.lovable.app",
      "https://preview--visual-sober-guide.lovable.app.evil.com",
      "https://evilpreview--visual-sober-guide.lovable.app",
      "https://preview--other-app.lovable.app",
      "https://x.preview--visual-sober-guide.lovable.app",
      "https://preview--visual-sober-guide.lovable.app:8443",
      "https://a41c1ac2-a7c2-4706-9492-78a628915cbb.lovableproject.com",
    ]) {
      expect(checkOrigin(h({ origin: bad }), false)).toBe("reject");
      expect(checkOrigin(h({ referer: `${bad}/x` }), false)).toBe("reject");
    }
    expect(checkOrigin(h({ origin: "null" }), false)).toBe("reject");
  });
});

describe("limiter fails closed", () => {
  it("missing SESSION_SECRET blocks and logs only a fixed code", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const hit = vi.fn();
    const r = await checkRateLimitFor("ai", h({ "cf-connecting-ip": IP }), { hit });
    expect(r).toEqual({ ok: false, reason: "failed" });
    expect(hit).not.toHaveBeenCalled();
    expect(log.mock.calls).toEqual([["RL_NO_SECRET"]]);
  });

  it("counter error blocks", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await checkRateLimitFor("ms", h({ "cf-connecting-ip": IP }), {
      secret: SECRET,
      hit: async () => {
        throw new Error("db down");
      },
    });
    expect(r).toEqual({ ok: false, reason: "failed" });
  });

  it("over the limit returns limited with retryAfter", async () => {
    const r = await checkRateLimitFor("ai", h({ "cf-connecting-ip": IP }), {
      secret: SECRET,
      hit: async () => 11,
      now: new Date("2026-10-24T00:00:30Z"),
    });
    expect(r).toEqual({ ok: false, reason: "limited", retryAfter: 30 });
  });

  it("under the limit is allowed and checks all three buckets", async () => {
    const hit = vi.fn(async () => 1);
    const r = await checkRateLimitFor("md", h({ "cf-connecting-ip": IP6 }), { secret: SECRET, hit });
    expect(r).toEqual({ ok: true });
    expect(hit).toHaveBeenCalledTimes(3);
  });

  it("unknown callers get 5x per-client limits", async () => {
    const r = await checkRateLimitFor("ai", h(), { secret: SECRET, hit: async () => 50 });
    expect(r.ok).toBe(true);
  });
});

describe("voice route", () => {
  const req = (text: string, headers: Record<string, string> = {}) =>
    new Request("https://www.nextsoberhourapp.com/api/voice", {
      method: "POST",
      headers: { "content-type": "application/json", "cf-connecting-ip": IP, ...headers },
      body: JSON.stringify({ text, voice: "Calm" }),
    });
  const ok = () => new Response(new Uint8Array([1]), { status: 200 });

  it("accepts 900 characters and rejects 901", async () => {
    const fetchImpl = vi.fn(async () => ok());
    const env = { apiKey: "k", secret: SECRET, hit: async () => 1, fetchImpl };
    expect((await handleVoice(req("a".repeat(900)), env)).status).toBe(200);
    expect((await handleVoice(req("a".repeat(901)), env)).status).toBe(400);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("returns 429 with Retry-After and never calls ElevenLabs when limited", async () => {
    const fetchImpl = vi.fn(async () => ok());
    const res = await handleVoice(req("hello"), {
      apiKey: "k",
      secret: SECRET,
      hit: async () => 999,
      fetchImpl,
    });
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fails closed (503) on counter error or missing secret", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => ok());
    const broken = await handleVoice(req("hello"), {
      apiKey: "k",
      secret: SECRET,
      hit: async () => {
        throw new Error("x");
      },
      fetchImpl,
    });
    const noSecret = await handleVoice(req("hello"), { apiKey: "k", fetchImpl });
    expect(broken.status).toBe(503);
    expect(noSecret.status).toBe(503);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("rejects an unrelated origin with 403", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => ok());
    const res = await handleVoice(req("hi", { origin: "https://evil.lovable.app" }), {
      apiKey: "k",
      secret: SECRET,
      hit: async () => 1,
      fetchImpl,
    });
    expect(res.status).toBe(403);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("accepts the Samsung Preview origin, still rejects look-alikes (ElevenLabs mocked)", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => ok());
    const env = { apiKey: "k", secret: SECRET, hit: async () => 1, fetchImpl };
    const good = await handleVoice(
      req("hi", { origin: "https://preview--visual-sober-guide.lovable.app" }),
      env,
    );
    expect(good.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    for (const bad of [
      "https://preview--visual-sober-guide.lovable.app.evil.com",
      "http://preview--visual-sober-guide.lovable.app",
      "https://preview--other-app.lovable.app",
    ]) {
      expect((await handleVoice(req("hi", { origin: bad }), env)).status).toBe(403);
    }
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("never logs the raw IP or its /64", async () => {
    const lines: string[] = [];
    for (const m of ["error", "warn", "log"] as const) {
      vi.spyOn(console, m).mockImplementation((...a: unknown[]) => {
        lines.push(a.map(String).join(" "));
      });
    }
    const base = { apiKey: "k", fetchImpl: async () => new Response(null, { status: 500 }) };
    for (const ip of [IP, IP6]) {
      const r = (t: string) =>
        new Request("https://x/api/voice", {
          method: "POST",
          headers: { "cf-connecting-ip": ip },
          body: JSON.stringify({ text: t }),
        });
      await handleVoice(r("a"), { ...base, secret: SECRET, hit: async () => 1 });
      await handleVoice(r("a"), { ...base, secret: SECRET, hit: async () => 9999 });
      await handleVoice(r("a"), {
        ...base,
        secret: SECRET,
        hit: async () => {
          throw new Error(ip);
        },
      });
      await handleVoice(r("a"), base);
    }
    const all = lines.join("\n");
    expect(all).not.toContain(IP);
    expect(all).not.toContain("2001:db8");
    expect(all).not.toContain("2001:0db8");
  });
});

describe("Maps coordinates", () => {
  const base = { query: "park" };
  it("rejects out-of-range latitude/longitude, accepts edges", () => {
    for (const [lat, lng] of [
      [91, 0],
      [-91, 0],
      [0, 181],
      [0, -181],
      [Number.NaN, 0],
    ]) {
      expect(NearbyInput.safeParse({ ...base, lat, lng }).success).toBe(false);
    }
    for (const [lat, lng] of [
      [90, 180],
      [-90, -180],
    ]) {
      expect(NearbyInput.safeParse({ ...base, lat, lng }).success).toBe(true);
    }
  });
});

describe("chunkForSpeech never exceeds 900", () => {
  const cases: Record<string, string> = {
    "long sentence, no punctuation": "word ".repeat(1000),
    "unbroken string": "x".repeat(3000),
    emoji: "😀".repeat(2000),
    mixed:
      "Box breathing. In for four, hold for four. " +
      "A story with no full stop ".repeat(80) +
      "Blueprint: leave at 9! Text your trusted person? " +
      "AI line without end " .repeat(60),
  };
  for (const [name, text] of Object.entries(cases)) {
    it(name, () => {
      const chunks = chunkForSpeech(text);
      for (const c of chunks) {
        expect(c.length).toBeLessThanOrEqual(900);
        expect(/[\uD800-\uDBFF]$/.test(c)).toBe(false);
        expect(/^[\uDC00-\uDFFF]/.test(c)).toBe(false);
      }
      expect(chunks.join("").replace(/\s/g, "")).toBe(text.replace(/\s/g, ""));
    });
  }
});
