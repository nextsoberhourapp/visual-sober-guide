import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const m = vi.hoisted(() => ({
  state: { level: "free", source: null, checking: false } as { level: string; source: string | null; checking: boolean },
  native: false,
}));
vi.mock("@/lib/access", () => ({ usePlusAccess: () => m.state }));
vi.mock("@/lib/native", () => ({ isNativeAndroid: () => m.native, isNativeIOS: () => false }));
vi.mock("@tanstack/react-router", async (orig) => ({
  ...(await orig<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (opts: unknown) => opts,
  Link: ({ to, search, children, className, onClick }: { to: string; search?: Record<string, unknown>; children: React.ReactNode; className?: string; onClick?: () => void }) => {
    const q = search ? `?${new URLSearchParams(Object.entries(search).map(([k, v]) => [k, String(v)])).toString()}` : "";
    return <a href={`${to}${q}`} className={className} onClick={onClick}>{children}</a>;
  },
  useRouter: () => ({ history: { back: () => {} } }),
  useNavigate: () => () => {},
  useRouterState: () => ({ location: { pathname: "/plans" } }),
}));

import { SavePlanForm, SavePlanSection } from "@/routes/blueprint";
import { PlanDetail, PlansView } from "@/routes/plans";
import { deletePlan, listPlans, PLANS_KEY, savePlan, type SavedPlan } from "@/lib/saved-plans";

let store: Map<string, string>;
beforeEach(() => {
  m.state = { level: "free", source: null, checking: false };
  m.native = false;
  store = new Map();
  (globalThis as unknown as Record<string, unknown>)["localStorage"] = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
});

const input = {
  windowLabel: "Tonight",
  minutes: 45,
  ideas: [{ title: "Walk the block", caption: "Fresh air" }],
  drink: { name: "Arnold Palmer", build: "Half iced tea + half lemonade" },
};
const noop = () => {};
const view = (plans: SavedPlan[], open: SavedPlan | null = null, plus = false) =>
  renderToStaticMarkup(
    <PlansView plans={plans} open={open} person={null} plus={plus} checking={false} native={m.native}
      onOpen={noop} onClose={noop} onDelete={noop} onStart={noop} />,
  );
const blueprintSrc = readFileSync("src/routes/blueprint.tsx", "utf8");

describe("saved plans screens", () => {
  it("10. Free: Blueprint plan stays free; save box shows the Plus preview and nothing is saved", () => {
    const html = renderToStaticMarkup(<SavePlanSection input={input} />);
    expect(html).toContain("Save this plan");
    expect(html).toContain("Keep your plans ready for the moments that test you.");
    expect(html).not.toContain(">Save</button>");
    expect(store.has(PLANS_KEY)).toBe(false);
    // Only the save box is gated: the plan itself is not wrapped.
    expect(blueprintSrc.match(/<PlusGate/g)).toHaveLength(1);
    expect(blueprintSrc).toContain("Your plan");
    expect(blueprintSrc).toContain("buildPlanText(");
  });

  it("11. Plus: Blueprint saves a plan and it appears in /plans", () => {
    m.state = { level: "plus", source: "android", checking: false };
    const box = renderToStaticMarkup(<SavePlanSection input={input} />);
    expect(box).toContain(">Save</button>");
    expect(box).toContain('value="My plan · Tonight"');
    const r = savePlan({ ...input, name: "Friday" });
    expect(r.ok).toBe(true);
    const ok = renderToStaticMarkup(<SavePlanForm name="Friday" result={r} onName={noop} onSave={noop} />);
    expect(ok).toContain("Saved to My saved plans");
    expect(ok).toContain('href="/plans"');
    expect(view(listPlans(), null, true)).toContain("Friday");
  });

  it("12. Free with existing plans: list, open, start, delete work; saving new is blocked", () => {
    const r = savePlan({ ...input, name: "Old plan" });
    if (!r.ok) throw new Error("save failed");
    const list = view(listPlans());
    expect(list).toContain("Old plan");
    expect(list).toContain("Saving new plans needs Plus.");
    expect(list).not.toContain("Unlock with Plus");
    const detail = view(listPlans(), r.plan);
    expect(detail).toContain("Walk the block");
    expect(detail).toContain("Arnold Palmer");
    expect(detail).toContain("Start this hour");
    expect(detail).toContain("Pick my person");
    expect(detail).toContain("Delete");
    expect(deletePlan(r.plan.id)).toBe(true);
    expect(listPlans()).toEqual([]);
    expect(renderToStaticMarkup(<SavePlanSection input={input} />)).not.toContain(">Save</button>");
  });

  it("13. Start this hour uses the fixed label and never the plan name", () => {
    const r = savePlan({ ...input, name: "Secret Wedding Plan" });
    if (!r.ok) throw new Error("save failed");
    const html = renderToStaticMarkup(<PlanDetail plan={r.plan} person={null} onClose={noop} onDelete={noop} onStart={noop} />);
    const href = html.match(/href="(\/hour[^"]*)"/)?.[1] ?? "";
    expect(href).toContain("m=45");
    expect(decodeURIComponent(href.replace(/\+/g, " "))).toContain("a=My saved plan");
    expect(href).not.toMatch(/Secret|Wedding/);
  });

  it("14. Blueprint no longer has the fake Coming up row or Save my blueprint", () => {
    for (const s of ["Coming up", "Saturday game", "Plan ready", "Save my blueprint"]) {
      expect(blueprintSrc).not.toContain(s);
    }
    expect(blueprintSrc).not.toMatch(/to="\/profile"/);
    expect(blueprintSrc).toContain('to="/plans"');
  });

  it("15. Website, Free: says Plus is in the Android app, no /plus purchase link", () => {
    m.native = false;
    savePlan({ ...input, name: "Web plan" });
    const withPlans = view(listPlans());
    expect(withPlans).toContain("Plus is available in the Android app");
    expect(withPlans).not.toContain('href="/plus"');
    const empty = view([]);
    expect(empty).toContain("Plus is available in the Android app");
    expect(empty).not.toContain('href="/plus"');
    expect(empty).toContain("Build a plan now, free");
  });
});
