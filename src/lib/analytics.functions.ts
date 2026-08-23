import { createServerFn } from "@tanstack/react-start";
import { useSession } from "@tanstack/react-start/server";

type OwnerSession = { owner?: boolean };

export type NextAction = "keep_going" | "something_different" | "done" | "left_early";

export type MessageStat = {
  message: string;
  shown: number;
  completed: number;
  rate: number;
  keep_going: number;
  something_different: number;
  done: number;
  left_early: number;
};

type EventRow = {
  message: string;
  completed: boolean;
  next_action: string | null;
};

function sessionConfig() {
  return {
    password: process.env["SESSION_SECRET"]!,
    name: "nsh-owner",
    maxAge: 60 * 60 * 8,
    cookie: { httpOnly: true, secure: true, sameSite: "lax" as const, path: "/" },
  };
}

async function requireOwner() {
  const session = await useSession<OwnerSession>(sessionConfig());
  if (!session.data.owner) throw new Error("Not signed in as owner");
}

/** Loose client — message_events is analytics-only and not in the generated types. */
async function db() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin as unknown as {
    from: (table: string) => any;
  };
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const actions: NextAction[] = ["keep_going", "something_different", "done", "left_early"];

/** Record that one encouraging message was shown at the start of a timer. */
export const logMessageShown = createServerFn({ method: "POST" })
  .inputValidator((data: {
    sessionId: string;
    message: string;
    activity?: string;
    minutes?: number;
  }) => ({
    sessionId: String(data.sessionId ?? ""),
    message: String(data.message ?? "").slice(0, 200),
    activity: String(data.activity ?? "").slice(0, 120),
    minutes: Number.isFinite(Number(data.minutes)) ? Number(data.minutes) : null,
  }))
  .handler(async ({ data }) => {
    if (!uuid.test(data.sessionId) || !data.message) return { ok: false as const };
    const client = await db();
    const { error } = await client.from("message_events").insert({
      session_id: data.sessionId,
      message: data.message,
      activity: data.activity || null,
      minutes: data.minutes,
    });
    if (error) {
      console.error("analytics insert failed", error.code ?? "", error.message ?? "");
      return { ok: false as const };
    }
    return { ok: true as const };
  });

/** Record how that timer ended: finished, and which next step was tapped. */
export const logMessageOutcome = createServerFn({ method: "POST" })
  .inputValidator((data: { sessionId: string; completed?: boolean; nextAction?: string }) => ({
    sessionId: String(data.sessionId ?? ""),
    completed: Boolean(data.completed),
    nextAction: String(data.nextAction ?? ""),
  }))
  .handler(async ({ data }) => {
    if (!uuid.test(data.sessionId)) return { ok: false as const };
    const action = actions.includes(data.nextAction as NextAction)
      ? (data.nextAction as NextAction)
      : null;

    const patch: Record<string, unknown> = {};
    if (data.completed) {
      patch["completed"] = true;
      patch["completed_at"] = new Date().toISOString();
    }
    if (action) patch["next_action"] = action;
    if (Object.keys(patch).length === 0) return { ok: false as const };

    const client = await db();
    const { error } = await client
      .from("message_events")
      .update(patch)
      .eq("session_id", data.sessionId);
    if (error) return { ok: false as const };
    return { ok: true as const };
  });

/** Owner-only: message performance over the last 30 days. */
export const getMessageStats = createServerFn({ method: "GET" }).handler(async () => {
  await requireOwner();
  const client = await db();
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await client
    .from("message_events")
    .select("message, completed, next_action")
    .gte("shown_at", since)
    .limit(5000);

  const rows = (data ?? []) as EventRow[];
  const map = new Map<string, MessageStat>();

  for (const r of rows) {
    const key = r.message;
    const stat =
      map.get(key) ??
      ({
        message: key,
        shown: 0,
        completed: 0,
        rate: 0,
        keep_going: 0,
        something_different: 0,
        done: 0,
        left_early: 0,
      } satisfies MessageStat);
    stat.shown += 1;
    if (r.completed) stat.completed += 1;
    const act = r.next_action as NextAction | null;
    if (act && actions.includes(act)) {
      stat[act] = (stat[act] ?? 0) + 1;
    }
    map.set(key, stat);
  }

  const stats = [...map.values()].map((s) => ({
    ...s,
    rate: s.shown ? Math.round((s.completed / s.shown) * 100) : 0,
  }));
  stats.sort((a, b) => b.rate - a.rate || b.shown - a.shown);

  const totals = stats.reduce(
    (acc, s) => ({
      shown: acc.shown + s.shown,
      completed: acc.completed + s.completed,
    }),
    { shown: 0, completed: 0 },
  );

  return {
    stats,
    totals: {
      ...totals,
      rate: totals.shown ? Math.round((totals.completed / totals.shown) * 100) : 0,
    },
  };
});
