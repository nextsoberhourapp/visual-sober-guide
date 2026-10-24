import { createHmac } from "node:crypto";
import {
  bucketsFor,
  clientIpFromHeaders,
  secondsToWindowEnd,
  utcDay,
  type LimitKind,
} from "./rate-limit-core";

export type LimitResult =
  | { ok: true }
  | { ok: false; reason: "limited"; retryAfter: number }
  | { ok: false; reason: "failed" };

export type Hit = (bucket: string, windowSeconds: number) => Promise<number>;

/** Day-scoped id: unlinkable across UTC days; never contains the IP. */
export function clientId(secret: string, ip: string, now: Date): string {
  const dayKey = createHmac("sha256", secret).update(`nsh-rl-v1:${utcDay(now)}`).digest();
  return createHmac("sha256", dayKey).update(ip).digest("hex").slice(0, 32);
}

async function defaultHit(bucket: string, windowSeconds: number): Promise<number> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const call = supabaseAdmin.rpc("hit_rate_limit", {
    _bucket: bucket,
    _window_seconds: windowSeconds,
  });
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error("timeout")), 2000),
  );
  const { data, error } = await Promise.race([call, timeout]);
  if (error || typeof data !== "number") throw new Error("rl");
  return data;
}

/** Fails closed: any missing secret or counter error blocks the paid call. */
export async function checkRateLimitFor(
  kind: LimitKind,
  headers: Headers,
  opts: { secret?: string | undefined; hit?: Hit | undefined; now?: Date | undefined } = {},
): Promise<LimitResult> {
  const secret = opts.secret;
  if (!secret) {
    console.error("RL_NO_SECRET");
    return { ok: false, reason: "failed" };
  }
  const now = opts.now ?? new Date();
  const ip = clientIpFromHeaders(headers);
  const id = ip ? clientId(secret, ip, now) : null;
  const hit = opts.hit ?? defaultHit;
  try {
    for (const b of bucketsFor(kind, id)) {
      const n = await hit(b.name, b.windowSeconds);
      if (typeof n !== "number" || !Number.isFinite(n)) throw new Error("rl");
      if (n > b.max) {
        return { ok: false, reason: "limited", retryAfter: secondsToWindowEnd(now, b.windowSeconds) };
      }
    }
    return { ok: true };
  } catch {
    console.error("RL_DB_ERROR");
    return { ok: false, reason: "failed" };
  }
}

/** For server functions: reads the current request's headers and SESSION_SECRET. */
export async function checkRateLimit(kind: LimitKind): Promise<LimitResult> {
  const { getRequest } = await import("@tanstack/react-start/server");
  let headers: Headers;
  try {
    headers = getRequest()?.headers ?? new Headers();
  } catch {
    headers = new Headers(); // no request context: treat as "unknown" (stricter bucket)
  }
  return checkRateLimitFor(kind, headers, { secret: process.env["SESSION_SECRET"] });
}
