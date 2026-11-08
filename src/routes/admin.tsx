import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { BarChart3, Copy, Lock, Plus, Power, Trash2, LogOut } from "lucide-react";

import { ActionButton, Screen, SectionTitle, TopBar } from "@/components/visual";
import {
  addTester,
  listTesters,
  ownerSignIn,
  ownerSignOut,
  ownerStatus,
  removeTester,
  setGlobalBeta,
  setTesterActive,
  setTesterExpiry,
  visitorHeaderCheck,
} from "@/lib/beta.functions";
import { getMessageStats, type MessageStat } from "@/lib/analytics.functions";
import type { IpHeaderStatus } from "@/lib/rate-limit-core";

type Tester = {
  id: string;
  code: string;
  label: string;
  active: boolean;
  expires_at: string | null;
  created_at: string;
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Beta Testers — Next Sober Hour Owner Tools" },
      {
        name: "description",
        content: "Owner-only tools to add, pause and remove Next Sober Hour beta testers.",
      },
      { property: "og:title", content: "Beta Testers — Owner Tools" },
      { property: "og:description", content: "Manage private beta tester access." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

/** Plain invite link. The tester code is sent separately and typed in, never put in a web address. */
function inviteLink() {
  if (typeof window === "undefined") return "/beta";
  return `${window.location.origin}/beta`;
}

function Admin() {
  const [owner, setOwner] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [testers, setTesters] = useState<Tester[]>([]);
  const [enabled, setEnabled] = useState(true);
  const [label, setLabel] = useState("");
  const [expires, setExpires] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState("");
  const [stats, setStats] = useState<MessageStat[]>([]);
  const [totals, setTotals] = useState({ shown: 0, completed: 0, rate: 0 });
  const [ipCheck, setIpCheck] = useState<IpHeaderStatus | "error" | null>(null);

  const load = useCallback(async () => {
    const data = await listTesters();
    setTesters(data.testers as Tester[]);
    setEnabled(data.enabled);
    visitorHeaderCheck()
      .then(setIpCheck)
      .catch(() => setIpCheck("error"));
    try {
      const a = await getMessageStats();
      setStats(a.stats as MessageStat[]);
      setTotals(a.totals);
    } catch {
      setStats([]);
    }
  }, []);

  useEffect(() => {
    ownerStatus()
      .then(async ({ owner: isOwner }) => {
        setOwner(isOwner);
        if (isOwner) await load();
      })
      .catch(() => setOwner(false));
  }, [load]);

  async function signIn() {
    setError("");
    setBusy(true);
    try {
      const res = await ownerSignIn({ data: { password } });
      if (!res.ok) {
        setError("Couldn't sign in. Check the password or try again later.");
        return;
      }
      setPassword("");
      setOwner(true);
      await load();
    } catch {
      setError("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    try {
      await action();
      await load();
    } finally {
      setBusy(false);
    }
  }

  if (owner === null) {
    return (
      <Screen>
        <TopBar title="Beta testers" />
        <p className="px-5 text-lg text-muted-foreground">Finding something great for you…</p>
      </Screen>
    );
  }

  if (!owner) {
    return (
      <Screen>
        <TopBar title="Owner only" />
        <div className="px-5">
          <div className="rounded-2xl bg-surface p-5">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-primary" />
              <p className="text-sm font-semibold">Enter your owner password</p>
            </div>
            <input
              type="password"
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void signIn();
              }}
              className="mt-3 w-full rounded-xl bg-surface-2 px-4 py-3 text-sm outline-none"
              placeholder="Password"
            />
            {error ? <p className="pt-2 text-xs text-primary">{error}</p> : null}
            <div className="pt-4">
              <ActionButton onClick={() => void signIn()} icon={Lock}>
                {busy ? "Checking…" : "Unlock"}
              </ActionButton>
            </div>
          </div>
        </div>
      </Screen>
    );
  }

  return (
    <Screen>
      <TopBar title="Beta testers" />

      <div className="px-5">
        <div className="flex items-center gap-3 rounded-2xl bg-surface p-4">
          <Power className={enabled ? "size-5 text-accent" : "size-5 text-muted-foreground"} />
          <div className="flex-1">
            <p className="text-sm font-semibold">Tester access</p>
            <p className="text-[11px] text-muted-foreground">
              {enabled ? "ON — invite links work" : "OFF — all tester links are blocked"}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void run(() => setGlobalBeta({ data: { enabled: !enabled } }))}
            className="rounded-full bg-surface-2 px-4 py-2 text-xs font-semibold"
          >
            Turn {enabled ? "OFF" : "ON"}
          </button>
        </div>
      </div>

      <SectionTitle>Add a tester</SectionTitle>
      <div className="grid gap-2.5 px-5">
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="Name or label"
          className="w-full rounded-xl bg-surface px-4 py-3 text-sm outline-none"
        />
        <label className="text-[11px] text-muted-foreground" htmlFor="beta-expiry">
          Optional expiration date
        </label>
        <input
          id="beta-expiry"
          type="date"
          value={expires}
          onChange={(e) => setExpires(e.target.value)}
          className="w-full rounded-xl bg-surface px-4 py-3 text-sm outline-none"
        />
        <ActionButton
          icon={Plus}
          onClick={() =>
            void run(async () => {
              await addTester({ data: { label, expiresAt: expires || null } });
              setLabel("");
              setExpires("");
            })
          }
        >
          {busy ? "Working…" : "Add tester"}
        </ActionButton>
      </div>

      <SectionTitle>Testers</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {testers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No testers yet.</p>
        ) : null}

        {testers.map((t) => (
          <div key={t.id} className="rounded-2xl bg-surface p-4">
            <div className="flex items-center gap-2">
              <p className="flex-1 text-sm font-semibold">{t.label || "Tester"}</p>
              <span
                className={
                  t.active
                    ? "rounded-full bg-surface-2 px-2.5 py-1 text-[10px] font-semibold uppercase text-accent"
                    : "rounded-full bg-surface-2 px-2.5 py-1 text-[10px] font-semibold uppercase text-muted-foreground"
                }
              >
                {t.active ? "On" : "Off"}
              </span>
            </div>
            <p className="pt-1 font-mono text-xs text-muted-foreground">{t.code}</p>
            <p className="pt-1 text-[11px] text-muted-foreground">
              {t.expires_at
                ? `Expires ${new Date(t.expires_at).toLocaleDateString()}`
                : "No expiration"}
            </p>

            <div className="flex flex-wrap gap-2 pt-3">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(inviteLink());
                  setCopied(t.id);
                }}
                className="flex items-center gap-1.5 rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold"
              >
                <Copy className="size-3.5" />
                {copied === t.id ? "Copied" : "Copy link"}
              </button>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(t.code);
                  setCopied(`${t.id}:code`);
                }}
                className="flex items-center gap-1.5 rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold"
              >
                <Copy className="size-3.5" />
                {copied === `${t.id}:code` ? "Copied" : "Copy code"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void run(() => setTesterActive({ data: { id: t.id, active: !t.active } }))
                }
                className="rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold"
              >
                {t.active ? "Turn off" : "Turn on"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  void run(() =>
                    setTesterExpiry({ data: { id: t.id, expiresAt: expires || null } }),
                  )
                }
                className="rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold"
              >
                {expires ? "Set expiry above" : "Clear expiry"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => removeTester({ data: { id: t.id } }))}
                className="flex items-center gap-1.5 rounded-full bg-surface-2 px-3.5 py-2 text-xs font-semibold text-primary"
              >
                <Trash2 className="size-3.5" />
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <SectionTitle>Message analytics · last 30 days</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {stats.length === 0 ? (
          <p className="text-sm text-muted-foreground">No timer messages recorded yet.</p>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-4">
              <BarChart3 className="size-5 text-accent" />
              <p className="text-sm font-semibold">
                {totals.shown} shown · {totals.completed} finished · {totals.rate}%
              </p>
            </div>
            {stats.map((s) => (
              <div key={s.message} className="rounded-2xl bg-surface p-4">
                <p className="text-sm font-semibold">{s.message}</p>
                <p className="pt-1 text-xs text-muted-foreground">
                  Shown {s.shown} · finished {s.completed} · {s.rate}% completion
                </p>
                <p className="pt-1 text-[11px] text-muted-foreground">
                  Keep going {s.keep_going} · Something different {s.something_different} ·
                  Good for now {s.done} · Left early {s.left_early}
                </p>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="px-5 pt-6">
        <div className="rounded-2xl bg-surface p-4">
          <p className="text-sm font-semibold">Visitor address check</p>
          <p className="pt-1 text-xs text-muted-foreground">
            {ipCheck === null
              ? "Checking…"
              : ipCheck === "error"
                ? "Could not check"
                : ipCheck.valid
                  ? `Yes — received (${ipCheck.family === "v6" ? "IPv6" : "IPv4"})`
                  : ipCheck.present
                    ? "No — received but not a valid address"
                    : "No — not received"}
          </p>
        </div>
      </div>

      <div className="px-5 pt-6">
        <ActionButton
          tone="quiet"
          icon={LogOut}
          onClick={() =>
            void ownerSignOut().then(() => {
              setOwner(false);
              setTesters([]);
            })
          }
        >
          Sign out
        </ActionButton>
      </div>
    </Screen>
  );
}
