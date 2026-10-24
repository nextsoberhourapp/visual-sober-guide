import { createServerFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";

type OwnerSession = { owner?: boolean };

type Tester = {
  id: string;
  code: string;
  label: string;
  active: boolean;
  expires_at: string | null;
  created_at: string;
};

function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "nsh-owner",
    maxAge: 60 * 60 * 8,
    cookie: { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/" },
  };
}


async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

async function requireOwner() {
  const session = await useSession<OwnerSession>(sessionConfig());
  if (!session.data.owner) throw new Error("Not signed in as owner");
}

function normalize(code: string) {
  return code.trim().toUpperCase().slice(0, 40);
}

/** Validate a tester code against the list, the master switch and the expiry. */
async function checkCode(rawCode: string) {
  const code = normalize(rawCode);
  if (!code) return { ok: false as const, reason: "unknown" as const };

  const db = await admin();
  const { data: settings } = await db
    .from("beta_settings")
    .select("enabled")
    .eq("id", true)
    .maybeSingle();
  if (settings && settings.enabled === false) {
    return { ok: false as const, reason: "paused" as const };
  }

  const { data } = await db
    .from("beta_testers")
    .select("code, label, active, expires_at")
    .eq("code", code)
    .maybeSingle();

  if (!data) return { ok: false as const, reason: "unknown" as const };
  if (!data.active) return { ok: false as const, reason: "removed" as const };
  if (data.expires_at && new Date(data.expires_at).getTime() < Date.now()) {
    return { ok: false as const, reason: "expired" as const };
  }
  return { ok: true as const, label: data.label ?? "", code };
}

export const redeemTesterCode = createServerFn({ method: "POST" })
  .inputValidator((data: { code: string }) => ({ code: String(data.code ?? "") }))
  .handler(async ({ data }) => checkCode(data.code));

export const verifyTesterCode = createServerFn({ method: "POST" })
  .inputValidator((data: { code: string }) => ({ code: String(data.code ?? "") }))
  .handler(async ({ data }) => checkCode(data.code));

export const ownerSignIn = createServerFn({ method: "POST" })
  .inputValidator((data: { password: string }) => ({
    password: String(data.password ?? ""),
  }))
  .handler(async ({ data }) => {
    const expected = process.env["ADMIN_PASSWORD"];
    if (!expected) throw new Error("Owner password is not set up yet");
    const { checkOwnerPassword } = await import("./owner-signin.server");
    const { getRequest } = await import("@tanstack/react-start/server");
    let headers: Headers;
    try {
      headers = getRequest()?.headers ?? new Headers();
    } catch {
      headers = new Headers();
    }
    const result = await checkOwnerPassword(data.password, headers, {
      expected,
      secret: process.env["SESSION_SECRET"],
    });
    if (result !== "ok") return { ok: false as const };
    const session = await useSession<OwnerSession>(sessionConfig());
    await session.update({ owner: true });
    return { ok: true as const };
  });

export const ownerSignOut = createServerFn({ method: "POST" }).handler(async () => {
  const session = await useSession<OwnerSession>(sessionConfig());
  await session.clear();
  return { ok: true as const };
});

export const ownerStatus = createServerFn({ method: "GET" }).handler(async () => {
  const session = await useSession<OwnerSession>(sessionConfig());
  return { owner: Boolean(session.data.owner) };
});

/** TEMPORARY release-gate check (owner only): did the trusted visitor-address header arrive? */
export const visitorHeaderCheck = createServerFn({ method: "GET" }).handler(async () => {
  await requireOwner();
  const { getRequest } = await import("@tanstack/react-start/server");
  const { ipHeaderStatus } = await import("./rate-limit-core");
  let headers: Headers;
  try {
    headers = getRequest()?.headers ?? new Headers();
  } catch {
    headers = new Headers();
  }
  return ipHeaderStatus(headers);
});

export const listTesters = createServerFn({ method: "GET" }).handler(async () => {
  await requireOwner();
  const db = await admin();
  const [{ data: testers }, { data: settings }] = await Promise.all([
    db.from("beta_testers").select("*").order("created_at", { ascending: false }),
    db.from("beta_settings").select("enabled").eq("id", true).maybeSingle(),
  ]);
  return {
    testers: (testers ?? []) as Tester[],
    enabled: settings?.enabled ?? true,
  };
});

export const addTester = createServerFn({ method: "POST" })
  .inputValidator((data: { label: string; expiresAt?: string | null }) => ({
    label: String(data.label ?? "").slice(0, 60),
    expiresAt: data.expiresAt ? String(data.expiresAt) : null,
  }))
  .handler(async ({ data }) => {
    await requireOwner();
    const db = await admin();
    const code = `NSH-${Math.random().toString(36).slice(2, 8).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;
    const { data: row, error } = await db
      .from("beta_testers")
      .insert({
        code,
        label: data.label || "Tester",
        active: true,
        expires_at: data.expiresAt ? new Date(data.expiresAt).toISOString() : null,
      })
      .select("*")
      .single();
    if (error) throw new Error("Could not add that tester");
    return row as Tester;
  });

export const setTesterActive = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; active: boolean }) => ({
    id: String(data.id),
    active: Boolean(data.active),
  }))
  .handler(async ({ data }) => {
    await requireOwner();
    const db = await admin();
    await db.from("beta_testers").update({ active: data.active }).eq("id", data.id);
    return { ok: true as const };
  });

export const setTesterExpiry = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; expiresAt: string | null }) => ({
    id: String(data.id),
    expiresAt: data.expiresAt ? String(data.expiresAt) : null,
  }))
  .handler(async ({ data }) => {
    await requireOwner();
    const db = await admin();
    await db
      .from("beta_testers")
      .update({
        expires_at: data.expiresAt ? new Date(data.expiresAt).toISOString() : null,
      })
      .eq("id", data.id);
    return { ok: true as const };
  });

export const removeTester = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => ({ id: String(data.id) }))
  .handler(async ({ data }) => {
    await requireOwner();
    const db = await admin();
    await db.from("beta_testers").delete().eq("id", data.id);
    return { ok: true as const };
  });

export const setGlobalBeta = createServerFn({ method: "POST" })
  .inputValidator((data: { enabled: boolean }) => ({ enabled: Boolean(data.enabled) }))
  .handler(async ({ data }) => {
    await requireOwner();
    const db = await admin();
    await db.from("beta_settings").upsert({ id: true, enabled: data.enabled });
    return { ok: true as const };
  });
