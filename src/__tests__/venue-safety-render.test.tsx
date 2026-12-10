import { mkdirSync, writeFileSync } from "node:fs";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentType } from "react";
import { classifyVenue } from "@/lib/venue-safety";

// Render the actual screens with synthetic query results and explicit post-location state.
// No provider calls, participant data, additional app routes or production UI changes.
const m = vi.hoisted(() => ({ index: 0, overrides: new Map<number, unknown>(), places: [] as unknown[] }));
vi.mock("@/components/PlusRoute", () => ({ PlusRoute: ({ children }: { children: unknown }) => children }));
vi.mock("react", async (original) => {
  const actual = await original<typeof import("react")>();
  return { ...actual, useState: (initial: unknown) => {
    const index = m.index++;
    return actual.useState(m.overrides.has(index) ? m.overrides.get(index) : initial);
  } };
});
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  createFileRoute: () => (options: object) => ({ ...options, useSearch: () => ({}) }),
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) =>
    <a href={to} className={className}>{children}</a>,
  useRouter: () => ({ history: { back: () => {} } }),
  useNavigate: () => () => {},
  useRouterState: () => false,
}));
vi.mock("@tanstack/react-query", async (original) => ({
  ...(await original<typeof import("@tanstack/react-query")>()),
  useQuery: ({ queryKey }: { queryKey: unknown[] }) => ({
    data: String(queryKey[0]).includes("nearby") ? { status: "ok", places: m.places } : {},
    isPending: false, isError: false, isFetching: false,
  }),
}));
vi.mock("@tanstack/react-start", async (original) => ({
  ...(await original<typeof import("@tanstack/react-start")>()), useServerFn: () => () => {},
}));
vi.mock("@/components/AiChoiceSheet", () => ({ AiChoiceHost: () => null }));
vi.mock("@/lib/ai-consent", async (original) => ({
  ...(await original<typeof import("@/lib/ai-consent")>()), useAiConsent: () => ({ aiKey: "off" }),
}));
vi.mock("@/lib/access", () => ({ usePlusAccess: () => ({ level: "free", checking: false }) }));

import { Route as Nearby } from "@/routes/nearby";
import { Route as Animals } from "@/routes/animals";
import { Route as Blueprint } from "@/routes/blueprint";
import { Route as Confidence } from "@/routes/confidence";

const screens = [
  { name: "nearby", route: Nearby, coords: 2, overrides: [[10, true]] },
  { name: "animals", route: Animals, coords: 6, overrides: [[2, true]] },
  { name: "blueprint", route: Blueprint, coords: 5, overrides: [[1, true], [2, "tonight"]] },
  { name: "confidence", route: Confidence, coords: 5, overrides: [] },
] as const;

beforeAll(async () => {
  for (const screen of screens) {
    const component = (screen.route as unknown as { component: { preload: () => Promise<unknown> } }).component;
    await component.preload();
  }
});

function render(screen: typeof screens[number], primary: string | null, bar = false) {
  const verdict = classifyVenue({ displayName: { text: "Synthetic Activity Venue" }, primaryType: primary, types: bar ? ["bar"] : [] }, "recreation");
  m.places = verdict === "exclude" ? [] : [{
    id: "synthetic", name: "Synthetic Activity Venue", description: "Activity venue", address: "Example address",
    distanceMiles: 1, phone: null, hours: null, cost: null, rating: null, photo: null,
    photoMeta: null, attributions: [], mapsUri: null, website: null, alcoholNotice: verdict === "notice",
  }];
  m.index = 0;
  m.overrides = new Map<number, unknown>(screen.overrides);
  m.overrides.set(screen.coords, { lat: 1, lng: 2 });
  // createFileRoute is mocked above; the runtime object contains component directly.
  const Render = (screen.route as unknown as { component: ComponentType }).component;
  return renderToStaticMarkup(<Render />);
}

describe("actual place-screen renders with synthetic results", () => {
  for (const screen of screens) {
    it(`${screen.name}: notice place renders a warning`, () => {
      const html = render(screen, "restaurant", true);
      expect(html).toContain("Synthetic Activity Venue");
      expect(html).toContain("Alcohol may be served here.");
      mkdirSync("/tmp/browser/venue-safety", { recursive: true });
      writeFileSync(`/tmp/browser/venue-safety/${screen.name}.html`, html);
    });
    it(`${screen.name}: allow place renders without a warning`, () => {
      const html = render(screen, "park");
      expect(html).toContain("Synthetic Activity Venue");
      expect(html).not.toContain("Alcohol may be served here.");
    });
    it(`${screen.name}: excluded pool preserves its existing empty behavior`, () => {
      const html = render(screen, "vineyard");
      expect(html).not.toContain("Synthetic Activity Venue");
      expect(html).not.toContain("Alcohol may be served here.");
      if (screen.name === "blueprint") {
        // Blueprint has no nearby empty-state sentence: it keeps the plan and hides the empty list.
        expect(html).toContain("Your plan");
      } else {
        expect(html).toContain("Nothing open nearby for");
      }
    });
  }
});