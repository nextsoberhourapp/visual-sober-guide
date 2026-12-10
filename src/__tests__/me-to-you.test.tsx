import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { winTotals, type Win } from "@/lib/profile";

const read = (p: string) => readFileSync(p, "utf8");
const home = read("src/routes/index.tsx");
const you = read("src/routes/profile.tsx");
const progress = read("src/routes/progress.tsx");
const flex = read("src/routes/flex.tsx");
const win = (minutes: number): Win => ({ at: Date.now(), minutes } as Win);

describe("F2: Me moves from Home to You", () => {
  it("Home has no Me section and keeps the other sections in order", () => {
    expect(home).not.toMatch(/<SectionTitle>Me<\/SectionTitle>|My hours won|Real sober stories|title="Sober flex"/);
    const titles = [...home.matchAll(/<SectionTitle>([^<]+)<\/SectionTitle>/g)].map((m) => m[1]);
    expect(titles).not.toContain("Me");
    expect(titles.indexOf("In the moment")).toBeGreaterThan(-1);
  });

  it("Home still links every page the old 'Show me more of' had", () => {
    for (const p of ["/gameday", "/faith", "/mocktails", "/blueprint"]) expect(home).toContain(`to="${p}"`);
    expect(readFileSync("src/components/HomeFeaturedPair.tsx", "utf8")).toContain(`to="/confidence"`);
  });

  it("You shows My hours won then Real sober stories right under the header", () => {
    expect(you).not.toContain("Show me more of");
    const header = you.indexOf("Hide my details");
    const hours = you.indexOf('title="My hours won"');
    const stories = you.indexOf('title="Real sober stories"');
    const next = you.indexOf("<SectionTitle>", header);
    expect(header).toBeLessThan(hours);
    expect(hours).toBeLessThan(stories);
    expect(stories).toBeLessThan(next);
    expect(you.slice(hours - 120, hours + 120)).toContain('to="/progress"');
    expect(you.slice(hours, hours + 200)).toContain('caption="Your hours and Sober flex"');
    expect(you.slice(stories - 120, stories + 120)).toContain('to="/stories"');
    expect(you.slice(stories, stories + 120)).toContain('caption="Real people, one honest line"');
  });

  it("/flex is linked from /progress and goes back to /progress", () => {
    expect(progress).toContain('to="/flex"');
    expect(flex).toContain('back="/progress"');
  });

  it("on /progress, Show my flex sits above Ideas for your next hour", () => {
    expect(progress).not.toContain("Hours you got through");
    expect(progress.indexOf("Show my flex")).toBeLessThan(progress.indexOf("Ideas for your next hour"));
    expect(progress).toContain("this week · ${totals.hours} total");
  });

  it("/flex example tiles are renamed", () => {
    expect(flex).not.toContain("Recent wins");
    expect(flex).toContain("Ideas for your next hour");
  });

  it("no screen shows a fixed '20 hours' or pairs a number with 'sober'", () => {
    for (const f of [home, you, progress, flex]) {
      expect(f).not.toMatch(/20 hours/);
      expect(f).not.toMatch(/hours sober/);
    }
    for (const f of [progress, flex]) expect(f).toContain('"Protecting one hour at a time."');
  });

  it("You blurs the real total with Hide my details and hides it at zero", () => {
    expect(you).toMatch(/winHours > 0 &&[\s\S]{0,80}\$\{privacyBlur\}`\}>\{winHours\} hours protected/);
  });

  it("totals: zero, partial and multiple hours", () => {
    expect(winTotals([]).count).toBe(0);
    expect(winTotals([win(15)]).hours).toBe(0.3);
    expect(winTotals([win(15), win(30)]).hours).toBe(0.8);
    expect(winTotals([win(60), win(60), win(60)]).hours).toBe(3);
  });
});
