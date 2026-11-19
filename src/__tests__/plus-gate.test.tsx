import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const m = vi.hoisted(() => ({
  state: { level: "free", source: null, checking: false } as { level: string; source: string | null; checking: boolean },
  native: false,
}));
vi.mock("@/lib/access", () => ({ usePlusAccess: () => m.state }));
vi.mock("@/lib/native", () => ({ isNativeAndroid: () => m.native, isNativeIOS: () => false }));
vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>{children}</a>
  ),
}));

import { PlusGate } from "@/components/PlusGate";

const render = () =>
  renderToStaticMarkup(
    <PlusGate feature="savedPlans" preview={{ title: "Saved plans", line: "Keep plans for later." }}>
      <p>SECRET CHILD</p>
    </PlusGate>,
  );

beforeEach(() => {
  m.state = { level: "free", source: null, checking: false };
  m.native = false;
});

describe("PlusGate", () => {
  it("Plus: shows children", () => {
    m.state = { level: "plus", source: "android", checking: false };
    expect(render()).toContain("SECRET CHILD");
  });
  it("Free in native app: preview card with Unlock with Plus link to /plus", () => {
    m.native = true;
    const html = render();
    expect(html).toContain("Saved plans");
    expect(html).toContain("Keep plans for later.");
    expect(html).toMatch(/<a href="\/plus"[^>]*>.*Unlock with Plus/);
    expect(html).not.toContain("SECRET CHILD");
  });
  it("Free on website: Play link, no /plus purchase button", () => {
    const html = render();
    expect(html).toContain("Plus is available in the Android app");
    expect(html).toContain("https://play.google.com/store/apps/details?id=com.mmlegacyholdings.nextsoberhour");
    expect(html).not.toContain('href="/plus"');
    expect(html).not.toContain("Unlock with Plus");
    expect(html).not.toContain("SECRET CHILD");
  });
  it("Checking with no cache: loading state, not the lock", () => {
    m.state = { level: "free", source: null, checking: true };
    const html = render();
    expect(html).toContain('data-plus-gate="checking"');
    expect(html).not.toContain("Unlock with Plus");
    expect(html).not.toContain("Plus is available");
  });
});
