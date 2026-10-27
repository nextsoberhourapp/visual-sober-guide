/** Pure rate-limit helpers (no I/O). See rate-limit.server.ts for the counter. */

export type LimitKind = "ai" | "voice" | "ms" | "md" | "admin";

export const LIMITS: Record<LimitKind, { minute: number; day: number; global: number }> = {
  ai: { minute: 10, day: 150, global: 3000 },
  voice: { minute: 30, day: 400, global: 6000 },
  ms: { minute: 10, day: 100, global: 2000 },
  md: { minute: 90, day: 800, global: 8000 },
  // Owner sign-in: one account, so very low. Counts every attempt.
  // `global` is unused for admin (no shared bucket; see bucketsFor).
  admin: { minute: 5, day: 20, global: 0 },
};

/** Per-client limits are multiplied by this for callers with no trusted IP. */
export const UNKNOWN_MULTIPLIER = 5;

export const MINUTE_SECONDS = 60;
export const DAY_SECONDS = 86_400;

export function utcDay(now: Date): string {
  return now.toISOString().slice(0, 10);
}

function parseIpv4(s: string): number[] | null {
  const parts = s.split(".");
  if (parts.length !== 4) return null;
  const out: number[] = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (n > 255) return null;
    out.push(n);
  }
  return out;
}

/** Expand an IPv6 address to 8 numeric groups, or null if invalid. */
function parseIpv6(raw: string): number[] | null {
  let s = raw.toLowerCase();
  const zone = s.indexOf("%");
  if (zone >= 0) s = s.slice(0, zone);
  if (!s.includes(":")) return null;
  // IPv4 tail, e.g. ::ffff:1.2.3.4
  const lastColon = s.lastIndexOf(":");
  const tail = s.slice(lastColon + 1);
  if (tail.includes(".")) {
    const v4 = parseIpv4(tail);
    if (!v4) return null;
    s =
      s.slice(0, lastColon + 1) +
      ((v4[0]! << 8) | v4[1]!).toString(16) +
      ":" +
      ((v4[2]! << 8) | v4[3]!).toString(16);
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const missing = 8 - head.length - rest.length;
  if (halves.length === 1 ? head.length !== 8 : missing < 1) return null;
  const groups = [...head, ...Array(halves.length === 2 ? missing : 0).fill("0"), ...rest];
  const out: number[] = [];
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    out.push(parseInt(g, 16));
  }
  return out.length === 8 ? out : null;
}

/** IPv4 as given; IPv6 reduced to its /64. Returns null when not a valid IP. */
export function normalizeIp(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim();
  if (!s || s.length > 64) return null;
  const v4 = parseIpv4(s);
  if (v4) return v4.join(".");
  const v6 = parseIpv6(s);
  if (!v6) return null;
  return `${v6
    .slice(0, 4)
    .map((g) => g.toString(16).padStart(4, "0"))
    .join(":")}::/64`;
}

/** Only CF-Connecting-IP is trusted. X-Forwarded-For / X-Real-IP are never read. */
export function clientIpFromHeaders(headers: Headers): string | null {
  return normalizeIp(headers.get("cf-connecting-ip"));
}

export type IpHeaderStatus = { present: boolean; valid: boolean; family: "v4" | "v6" | null };

/** Temporary release-gate check: booleans only, never the address itself. */
export function ipHeaderStatus(headers: Headers): IpHeaderStatus {
  const raw = headers.get("cf-connecting-ip");
  const norm = normalizeIp(raw);
  return {
    present: Boolean(raw && raw.trim()),
    valid: norm !== null,
    family: norm === null ? null : norm.includes(":") ? "v6" : "v4",
  };
}

const PROJECT = "a41c1ac2-a7c2-4706-9492-78a628915cbb";

export const ALLOWED_ORIGINS: readonly string[] = [
  "https://www.nextsoberhourapp.com",
  "https://nextsoberhourapp.com",
  "https://visual-sober-guide.lovable.app",
  "https://preview--visual-sober-guide.lovable.app",
  `https://id-preview--${PROJECT}.lovable.app`,
  `https://project--${PROJECT}.lovable.app`,
  `https://project--${PROJECT}-dev.lovable.app`,
];

const DEV_ORIGINS = ["http://localhost:8080"];

/**
 * "allow" — allowed origin, or both headers absent (Android WebView compatibility;
 * still rate-limited). "reject" — a header is present but not on the exact list.
 */
export function checkOrigin(headers: Headers, dev: boolean): "allow" | "reject" {
  const origin = headers.get("origin");
  const referer = headers.get("referer");
  const raw = origin && origin !== "null" ? origin : referer;
  if (!raw) return origin === "null" ? "reject" : "allow";
  let value: string;
  try {
    value = new URL(raw).origin;
  } catch {
    return "reject";
  }
  if (ALLOWED_ORIGINS.includes(value)) return "allow";
  if (dev && DEV_ORIGINS.includes(value)) return "allow";
  return "reject";
}

export type Bucket = { name: string; windowSeconds: number; max: number };

/** Minute, client-day and global buckets use distinct names, so they never share a row. */
export function bucketsFor(kind: LimitKind, id: string | null): Bucket[] {
  const l = LIMITS[kind];
  const who = id ?? "unknown";
  const mult = id ? 1 : UNKNOWN_MULTIPLIER;
  const buckets: Bucket[] = [
    { name: `${kind}:m:${who}`, windowSeconds: MINUTE_SECONDS, max: l.minute * mult },
    { name: `${kind}:d:${who}`, windowSeconds: DAY_SECONDS, max: l.day * mult },
  ];
  // Owner sign-in has no shared bucket: strangers could fill it and lock the
  // owner out. Per-client limits plus a long random password are the defence.
  if (kind !== "admin") {
    buckets.push({ name: `${kind}:g`, windowSeconds: DAY_SECONDS, max: l.global });
  }
  return buckets;
}

export function secondsToWindowEnd(now: Date, windowSeconds: number): number {
  const t = Math.floor(now.getTime() / 1000);
  return windowSeconds - (t % windowSeconds);
}
