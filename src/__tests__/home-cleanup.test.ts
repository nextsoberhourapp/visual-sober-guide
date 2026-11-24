import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const home = readFileSync("src/routes/index.tsx", "utf8");
const body = home.slice(home.indexOf("function Index()"));
const links = [...body.matchAll(/to="(\/[^"]*)"/g)].map((m) => m[1]!);

describe("Batch F1 Home cleanup", () => {
  it("crisis chips and I NEED HELP NOW 15/30/60 come before any other card", () => {
    const firstCard = body.search(/<(PhotoCard|ListCard|ExploreTile)/);
    for (const t of ["m.uber.com", "ride.lyft.com", "Safe person", "tel:988", "I NEED HELP NOW.", 'to="/moment"'])
      expect(body.indexOf(t)).toBeGreaterThan(-1), expect(body.indexOf(t)).toBeLessThan(firstCard);
  });

  it("has no More options on Home", () => {
    expect(home).not.toContain("MoreOptions");
    expect(home).not.toMatch(/More options/i);
  });

  it("no two Home links go to the same page (15/30/60 /moment exempt)", () => {
    const other = links.filter((l) => l !== "/moment");
    expect(new Set(other).size).toBe(other.length);
  });

  it("every page Home linked before is still on Home or the bottom bar", () => {
    const before = ["/support", "/moment", "/blueprint", "/leave", "/myself", "/gameday", "/triggers", "/faith",
      "/mocktails", "/confidence", "/animals", "/companion", "/pick", "/activities", "/nearby", "/profile",
      "/progress", "/flex", "/stories", "/plus", "/guide", "/privacy", "/terms"];
    for (const p of before) expect(links).toContain(p);
  });

  it("nothing on Home is locked or priced", () => {
    expect(home).not.toMatch(/\bLock\b|\$\d|trial|Cancel anytime/i);
  });

  it("Home's Plus bar always reads the same words and links to /plus", () => {
    const i = body.indexOf('to="/plus"');
    expect(i).toBeGreaterThan(-1);
    expect(body.slice(i, i + 400)).toContain("Sober Hour Plus: see what's included");
    expect(body).not.toMatch(/My Plus|Go Plus/);
  });

  it("Home and You never read the shared Plus check", () => {
    const you = readFileSync("src/routes/profile.tsx", "utf8");
    for (const f of [home, you]) expect(f).not.toMatch(/usePlusAccess|lib\/access/);
  });

  it("/myself still links to Find a meeting with the meetings state", () => {
    const m = readFileSync("src/routes/myself.tsx", "utf8");
    const i = m.indexOf('label="Find a meeting"');
    expect(i).toBeGreaterThan(-1);
    expect(m.slice(i - 200, i)).toContain("state={meetingsState()}");
  });
});
