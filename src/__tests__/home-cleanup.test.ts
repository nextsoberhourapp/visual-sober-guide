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
      "/mocktails", "/animals", "/companion", "/find-something", "/activities", "/nearby",
      "/plus", "/guide", "/privacy", "/terms"]; // F2: /profile, /progress, /flex, /stories moved to You; /confidence lives in HomeFeaturedPair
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

  it("Home reads the shared Plus check once via useHomePlusDisplay; You never reads it", () => {
    const you = readFileSync("src/routes/profile.tsx", "utf8");
    expect(you).not.toMatch(/usePlusAccess|lib\/access|home-plus/);
    expect(home).not.toMatch(/usePlusAccess|lib\/access/);
    expect(home.match(/useHomePlusDisplay\(\)/g)?.length).toBe(1);
  });

  it("/myself still links to Find a meeting with the meetings state", () => {
    const m = readFileSync("src/routes/myself.tsx", "utf8");
    const i = m.indexOf('label="Find a meeting"');
    expect(i).toBeGreaterThan(-1);
    expect(m.slice(i - 200, i)).toContain("state={meetingsState()}");
  });

  it("F1b: the crisis row holding tel:988 wraps and does not scroll sideways", () => {
    const at = body.indexOf('href="tel:988"');
    const open = body.lastIndexOf("<div className=", at);
    const cls = body.slice(open, body.indexOf(">", open));
    expect(cls).toContain("flex-wrap");
    expect(cls).not.toContain("overflow-x-auto");
    expect(cls).not.toContain("no-scrollbar");
  });

  it("F1b: 988 is the first crisis chip and all five chips are still there", () => {
    const at = body.indexOf('href="tel:988"');
    const open = body.lastIndexOf("<div className=", at);
    const row = body.slice(open, body.indexOf("</div>", at));
    const order = ['href="tel:988"', 'href="https://m.uber.com/ul/"', 'href="https://ride.lyft.com/"', 'to="/support"', "<DisclaimerButton"];
    const pos = order.map((t) => row.indexOf(t));
    for (const p of pos) expect(p).toBeGreaterThan(-1);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
    for (const w of ["> 988", "> Uber", "> Lyft", "> Safe person"]) expect(row).toContain(w);
  });

  it("F1b: the I NEED HELP NOW description is not gray", () => {
    const at = body.indexOf("Feeling tempted or overwhelmed?");
    const cls = body.slice(body.lastIndexOf("<p className=", at), at);
    expect(cls).not.toContain("text-muted-foreground");
  });

  it("F1b: every crisis chip, including the disclaimer, asks for at least 48px", () => {
    const at = body.indexOf('href="tel:988"');
    const open = body.lastIndexOf("<div className=", at);
    const row = body.slice(open, body.indexOf("</div>", at));
    for (const chip of ["tel:988", "m.uber.com", "ride.lyft.com", 'to="/support"', "<DisclaimerButton"]) {
      const i = row.indexOf(chip);
      expect(i).toBeGreaterThan(-1);
      expect(row.slice(i, row.indexOf(">", i))).toContain("min-h-12");
    }
  });
  it("Plus batch B: Support → Near me → Plus bar → Find me something to do → Explore", () => {
    const order = ['title="Talk me through this moment"', 'title="Near me"', "Sober Hour Plus: see what's included",
      "Find me something to do</p>", "<HomeFeaturedPair />", "data-explore-grid"].map((t) => body.indexOf(t));
    for (const [n, i] of order.entries()) { expect(i).toBeGreaterThan(-1); if (n) expect(i).toBeGreaterThan(order[n - 1]!); }
  });
  it("Explore: 5 tiles in order, Faith free, the rest PLUS; no Dating tile", () => {
    const tiles = body.match(/<ExploreTile[^>]*\/>/g) ?? [];
    expect(tiles.map((t) => /to="([^"]+)"/.exec(t)?.[1])).toEqual(["/gameday", "/faith", "/mocktails", "/animals", "/activities"]);
    expect(tiles.map((t) => /\bplus\b/.test(t))).toEqual([true, false, true, true, true]);
  });
});
