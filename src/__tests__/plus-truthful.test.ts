import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { planTerms, plans } from "@/routes/plus";
import { PLAY_STORE_URL } from "@/lib/store-links";

const src = readFileSync("src/routes/plus.tsx", "utf8");
const monthly = plans.find((p) => p.name === "Monthly")!;
const yearly = plans.find((p) => p.name === "Yearly")!;
const allFallback = plans.flatMap((p) => [p.webTerms, p.appTerms]);

describe("Plus page claims only what Plus unlocks", () => {
  it("has no untrue feature claims", () => {
    for (const bad of ["Unlimited AI", "Personal picks", "Voice support", "picked for you", "Unlimited blueprints", "picks made for you"])
      expect(src).not.toContain(bad);
  });
  it("lists saved plans and says free tools stay free", () => {
    expect(src).toContain("PLUS_FEATURES");
    expect(src).toContain("Crisis help is always free. Many tools are free to use.");
  });
  it("never imports the Plus lock", () => {
    expect(src).not.toContain("PlusGate");
  });
});

describe("Plus prices and trial wording", () => {
  it("shows $48.99/year and $7.99/month, never $49", () => {
    expect(yearly.price).toBe("$48.99");
    expect(monthly.price).toBe("$7.99");
    expect(src).not.toMatch(/\$49[^.]/);
  });
  it("fallback wording never promises an unconditional trial", () => {
    for (const t of allFallback) {
      expect(t).not.toMatch(/^7 days free/);
      if (t.includes("7 days free")) expect(t).toContain("Eligible new subscribers may get 7 days free");
    }
    expect(monthly.webTerms).toContain("no free trial");
    expect(monthly.appTerms).toContain("no free trial");
    expect(src).not.toContain("7 days free.\"");
  });
  it("website text names Google Play; app text is store-neutral", () => {
    expect(planTerms(yearly, undefined, false)).toContain("Google Play shows your actual offer at checkout.");
    expect(planTerms(monthly, undefined, false)).toContain("Google Play shows your actual offer at checkout.");
    expect(planTerms(yearly, undefined, true)).toContain("The store shows your actual offer at checkout.");
    expect(planTerms(yearly, undefined, true)).not.toContain("Google Play");
    expect(planTerms(monthly, undefined, true)).not.toContain("Google Play");
  });
});

// Store-confirmed trial line is shared by Android and iOS via planTerms().
describe("store-confirmed trial line (Android and iOS)", () => {
  const android = (intro: boolean) => ({ id: "yearly", priceString: "$48.99", hasIntroOffer: intro });
  const ios = (intro: boolean) => ({ id: "com.nsh.yearly", priceString: "$49.99", hasIntroOffer: intro });
  it("Android with trial offer", () => {
    expect(planTerms(yearly, android(true), true)).toBe("7 days free, then $48.99/year. Auto-renews until canceled.");
  });
  it("Android without trial offer", () => {
    expect(planTerms(yearly, android(false), true)).toBe("$48.99/year. Auto-renews until canceled.");
  });
  it("iOS with intro offer", () => {
    expect(planTerms(yearly, ios(true), true)).toBe("7 days free, then $49.99/year. Auto-renews until canceled.");
  });
  it("iOS without intro offer", () => {
    expect(planTerms(yearly, ios(false), true)).toBe("$49.99/year. Auto-renews until canceled.");
  });
});

describe("Continue buttons", () => {
  it("website no longer loops to /profile and links to Google Play", () => {
    expect(src).not.toContain('to="/profile"');
    expect(src).toContain("href={PLAY_STORE_URL}");
    expect(src).toContain("Sober Hour Plus is available in the Next Sober Hour Android app");
    expect(PLAY_STORE_URL).toBe("https://play.google.com/store/apps/details?id=com.mmlegacyholdings.nextsoberhour");
  });
  it("native Continue and Restore still call their handlers", () => {
    expect(src).toContain("void onContinue();");
    expect(src).toContain("void onRestore();");
    expect(src).toContain("Restore purchases");
  });
});
