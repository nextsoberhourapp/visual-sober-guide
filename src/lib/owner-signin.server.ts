import { createHash, timingSafeEqual } from "node:crypto";
import { checkRateLimitFor, type Hit } from "./rate-limit.server";

export function passwordMatches(input: string, expected: string) {
  const a = createHash("sha256").update(input, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

/**
 * Every attempt (right or wrong) passes the shared limiter first, so a correct
 * password can't bypass an active limit. Limited, failed limiter and wrong
 * password all return the same "fail". The password is never logged or stored.
 */
export async function checkOwnerPassword(
  password: string,
  headers: Headers,
  opts: { expected: string; secret?: string | undefined; hit?: Hit | undefined; now?: Date | undefined },
): Promise<"ok" | "fail"> {
  const limit = await checkRateLimitFor("admin", headers, {
    secret: opts.secret,
    hit: opts.hit,
    now: opts.now,
  });
  if (!limit.ok) return "fail";
  return passwordMatches(password, opts.expected) ? "ok" : "fail";
}
