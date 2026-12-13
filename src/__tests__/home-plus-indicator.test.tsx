import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import type { AccessState } from "@/lib/access";

let state: AccessState = { level: "free", source: null, checking: false };
vi.mock("@/lib/access", () => ({ usePlusAccess: () => state }));
vi.mock("@tanstack/react-router", () => ({ Link: (p: { children: unknown }) => <a>{p.children as never}</a> }));

const { homePlusDisplay, useHomePlusDisplay } = await import("@/lib/home-plus");
const { HomeFeaturedPair } = await import("@/components/HomeFeaturedPair");
const { HomePlusContext } = await import("@/lib/home-plus");
const pair = (d: "free" | "plus" | "neutral") =>
  renderToStaticMarkup(<HomePlusContext.Provider value={d}><HomeFeaturedPair /></HomePlusContext.Provider>);
const home = readFileSync("src/routes/index.tsx", "utf8");
const FREE: AccessState = { level: "free", source: null, checking: false };
const plus = (source: AccessState["source"]): AccessState => ({ level: "plus", source, checking: false });

describe("Home Plus indicator display state", () => {
  beforeEach(() => (state = FREE));

  it("first render is neutral, before any check result", () => {
    expect(homePlusDisplay(false, plus("android"))).toBe("neutral");
    expect(homePlusDisplay(false, FREE)).toBe("neutral");
  });

  it("cached Plus while the check is running stays neutral", () => {
    expect(homePlusDisplay(true, { ...plus("android"), checking: true })).toBe("neutral");
    expect(homePlusDisplay(true, { ...FREE, checking: true })).toBe("neutral");
  });

  it("confirmed Plus shows for Android, iOS and web tester codes", () => {
    for (const s of ["android", "ios", "tester"] as const) expect(homePlusDisplay(true, plus(s))).toBe("plus");
  });

  it("resolved free stays free", () => expect(homePlusDisplay(true, FREE)).toBe("free"));

  it("first server/first render of the hook is neutral even with cached Plus", () => {
    state = plus("tester");
    const Probe = () => <i>{useHomePlusDisplay()}</i>;
    expect(renderToStaticMarkup(<Probe />)).toBe("<i>neutral</i>");
  });

  it("Plus → Free on a later recheck hides Plus", () => {
    expect(homePlusDisplay(true, plus("android"))).toBe("plus");
    expect(homePlusDisplay(true, FREE)).toBe("free");
  });

  it("Dating & confidence shows PLUS only for resolved free users", () => {
    expect(pair("free").match(/>PLUS</g)).toHaveLength(1);
    expect(pair("plus")).not.toContain(">PLUS<");
    expect(pair("neutral")).not.toContain(">PLUS<");
    expect(pair("plus")).toContain("COMING SOON");
  });

  it("Home wording per state: free unchanged, member message, neutral text", () => {
    expect(home).toContain("Sober Hour Plus: see what's included");
    expect(home).toContain("You have Sober Hour Plus");
    expect(home).toMatch(/display === "free" \? "PLUS"|display === "free" \? \(/);
  });

  it("988, Help and I NEED HELP NOW never depend on the Plus state", () => {
    const body = home.slice(home.indexOf("function Index()"));
    const crisis = body.slice(body.indexOf("tel:988"), body.indexOf("I NEED HELP NOW."));
    expect(crisis.length).toBeGreaterThan(0);
    expect(crisis).not.toMatch(/display/);
    expect(body.slice(0, body.indexOf("<HelpButton />") + 20)).toContain("<HelpButton />");
    expect(body.match(/<HelpButton \/>/g)).toHaveLength(1);
  });
});
