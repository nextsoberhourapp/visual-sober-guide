import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const m = vi.hoisted(() => ({
  native: false,
  cached: "free" as "free" | "plus",
  check: vi.fn(),
  pathname: "/gameday",
  state: undefined as unknown,
}));
vi.mock("@/lib/native", () => ({ isNativeAndroid: () => m.native, isNativeIOS: () => false }));
vi.mock("@/lib/access", () => ({
  cachedAccess: () => ({ level: m.cached, source: null, checking: false }),
  checkAccess: () => m.check(),
}));
vi.mock("@tanstack/react-router", () => ({
  useLocation: () => ({ pathname: m.pathname, state: m.state }),
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>{children}</a>
  ),
}));

import { PlusRoute, PlusRouteView, resolvePlusLevel } from "@/components/PlusRoute";
import { freePassState } from "@/lib/free-pass";

const view = (level: "free" | "plus" | null, pass = false) =>
  renderToStaticMarkup(
    <PlusRouteView feature="gameday" pass={pass} level={level}>
      <p>PAID CONTENT</p>
    </PlusRouteView>,
  );

beforeEach(() => {
  Object.assign(m, { native: false, cached: "free", pathname: "/gameday", state: undefined });
  m.check.mockReset().mockResolvedValue({ level: "free", source: null, checking: false });
});

describe("PlusRoute", () => {
  it("free → that screen's preview, no content", () => {
    const html = view("free");
    expect(html).toContain("Game day, sober");
    expect(html).not.toContain("PAID CONTENT");
    expect(html).toContain('href="/"');
    expect(html).toContain("Back to Now");
    expect(html).toMatch(/href="\/support"[^>]*>Need help right now\? Go to Support/);
  });
  it("website preview: Android line + Get it on Google Play, no Unlock", () => {
    const html = view("free");
    expect(html).toContain("Plus is available in the Next Sober Hour Android app.");
    expect(html).toContain("Get it on Google Play");
    expect(html).not.toContain("Unlock with Plus");
  });
  it("app preview: Unlock with Plus → /plus", () => {
    m.native = true;
    expect(view("free")).toMatch(/href="\/plus"[^>]*>.*Unlock with Plus/);
  });
  it("plus → content", () => expect(view("plus")).toContain("PAID CONTENT"));
  it("checking → neutral state, no content and no upgrade prompt", () => {
    const html = view(null);
    expect(html).toContain('data-plus-route="checking"');
    expect(html).not.toMatch(/PAID CONTENT|Unlock|Google Play|Game day, sober/);
  });
  it("checking with a cached plus still shows no content on first render", () => {
    m.cached = "plus";
    expect(renderToStaticMarkup(<PlusRoute feature="gameday"><p>PAID CONTENT</p></PlusRoute>)).not.toContain("PAID CONTENT");
  });
  it("free pass → content with no subscription check", () => {
    m.state = freePassState("/gameday");
    const html = renderToStaticMarkup(<PlusRoute feature="gameday"><p>PAID CONTENT</p></PlusRoute>);
    expect(html).toContain("PAID CONTENT");
    expect(m.check).not.toHaveBeenCalled();
  });
  it("a pass for another screen does not open this one", () => {
    m.state = freePassState("/faith");
    expect(renderToStaticMarkup(<PlusRoute feature="gameday"><p>PAID CONTENT</p></PlusRoute>)).not.toContain("PAID CONTENT");
  });
  it("confirmed result is used", async () => {
    m.check.mockResolvedValue({ level: "plus", source: "android", checking: false });
    expect(await resolvePlusLevel()).toBe("plus");
  });
  it("offline: check error → last confirmed status", async () => {
    m.check.mockRejectedValue(new Error("offline"));
    m.cached = "plus";
    expect(await resolvePlusLevel()).toBe("plus");
    m.cached = "free";
    expect(await resolvePlusLevel()).toBe("free");
  });
  it("offline: check never finishes → last confirmed status after timeout", async () => {
    m.check.mockReturnValue(new Promise(() => {}));
    m.cached = "plus";
    expect(await resolvePlusLevel(10)).toBe("plus");
  });
});
