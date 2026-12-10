import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { prerender } from "react-dom/static";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const { SAVED } = vi.hoisted(() => ({ SAVED: ["Stress", "Lonely", "Court or legal"] }));

// The Confidence page reads `defaultProfile` on its first render (loadProfile runs in an effect,
// which a server render never runs), so the saved triggers are placed there for test 8.
vi.mock("@/components/PlusRoute", () => ({ PlusRoute: ({ children }: { children: unknown }) => children }));
vi.mock("@/lib/profile", async (orig) => {
  const real = await orig<typeof import("@/lib/profile")>();
  return { ...real, defaultProfile: { ...real.defaultProfile, triggers: SAVED } };
});
vi.mock("@tanstack/react-router", async (orig) => ({
  ...(await orig<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (opts: unknown) => ({ options: opts }),
  Link: ({ children, className }: { children: React.ReactNode; className?: string }) => <a className={className}>{children}</a>,
  useRouter: () => ({ history: { back: () => {} } }),
  useNavigate: () => () => {},
  useRouterState: () => ({ location: { pathname: "/confidence" } }),
}));
vi.mock("@tanstack/react-start", async (orig) => ({
  ...(await orig<typeof import("@tanstack/react-start")>()),
  useServerFn: () => async () => ({}),
}));

import { BUILTIN_TRIGGERS, buildConfidenceHelpRequest, triggerTags } from "@/lib/ai-payload";
import { defaultProfile, type Profile } from "@/lib/profile";
import { Route } from "@/routes/confidence";

const original = Object.hasOwn;
const withoutHasOwn = <T,>(fn: () => T): T => {
  delete (Object as { hasOwn?: unknown }).hasOwn;
  try {
    expect((Object as { hasOwn?: unknown }).hasOwn).toBeUndefined();
    return fn();
  } finally {
    Object.hasOwn = original;
  }
};
afterEach(() => {
  Object.hasOwn = original;
  vi.unstubAllGlobals();
});

const profile = { ...defaultProfile, triggers: SAVED } as Profile;

describe("older-browser compatibility: triggerTags without Object.hasOwn", () => {
  it("1. legacy aliases normalize", () => {
    expect(triggerTags(["Lonely", "Celebrating"])).toEqual(["Loneliness", "Celebration"]);
  });
  it("2. every built-in trigger passes through", () => {
    for (const t of BUILTIN_TRIGGERS) expect(triggerTags([t])).toEqual([t]);
  });
  it("3. custom or invalid text is excluded", () => {
    expect(triggerTags(["My boss made me mad", "Craving", "Not sure", "stress"])).toEqual([]);
  });
  it("4. duplicates are removed", () => {
    expect(triggerTags(["Stress", "Stress", "Lonely", "Loneliness"])).toEqual(["Stress", "Loneliness"]);
  });
  it("5. empty or malformed input is safe and never longer than 8", () => {
    for (const bad of [[], undefined, null, "Stress", {}, [1, null, {}, ["Stress"]]]) {
      expect(() => triggerTags(bad)).not.toThrow();
      expect(triggerTags(bad)).toEqual([]);
    }
    expect(triggerTags([...BUILTIN_TRIGGERS, "Lonely", "Celebrating"]).length).toBeLessThanOrEqual(8);
  });
  it("6. prototype names cannot bypass the allowlist", () => {
    expect(triggerTags(["__proto__", "constructor", "toString", "hasOwnProperty", "valueOf"])).toEqual([]);
  });
  it("7. with Object.hasOwn deleted, results match and nothing throws", () => {
    const inputs: unknown[] = [["Lonely", "Celebrating"], ["Stress", "Stress", "Lonely", "Loneliness"], ["__proto__", "toString"], SAVED];
    const before = inputs.map((i) => triggerTags(i));
    const reqBefore = buildConfidenceHelpRequest("say", profile);
    const [after, reqAfter] = withoutHasOwn(() => [inputs.map((i) => triggerTags(i)), buildConfidenceHelpRequest("say", profile)] as const);
    expect(after).toEqual(before);
    expect(reqAfter).toEqual(reqBefore);
    expect(Object.hasOwn).toBe(original);
  });
  it("8. with Object.hasOwn deleted, the Confidence page renders with saved triggers", async () => {
    const store = new Map([["nsh.profile", JSON.stringify(profile)]]);
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    const Page = (Route as unknown as { options: { component: React.ComponentType } }).options.component;
    delete (Object as { hasOwn?: unknown }).hasOwn;
    let prelude: ReadableStream;
    try {
      // prerender waits for lazy parts, so the whole page is rendered, not a loading fallback.
      ({ prelude } = await prerender(
        <QueryClientProvider client={new QueryClient()}>
          <Page />
        </QueryClientProvider>,
      ));
    } finally {
      Object.hasOwn = original;
    }
    // Reading the stream uses Node's own Response, which itself needs Object.hasOwn, so it runs after restore.
    const html = await new Response(prelude).text();
    expect(html).toContain("Dating &amp; confidence");
    expect(html).toContain("Quick help");
    expect(html.length).toBeGreaterThan(100);
    expect(Object.hasOwn).toBe(original);
  });
});

describe("guard", () => {
  it("no source file under src/ (outside __tests__) calls Object.hasOwn(", () => {
    const hits: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) { if (n !== "__tests__") walk(p); }
        else if (/\.(t|j)sx?$/.test(n) && readFileSync(p, "utf8").includes("Object.hasOwn(")) hits.push(p);
      }
    };
    walk("src");
    expect(hits).toEqual([]);
  });
});
