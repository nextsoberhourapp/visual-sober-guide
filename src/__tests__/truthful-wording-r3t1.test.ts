import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const read = (p: string) => readFileSync(resolve(__dirname, "..", p), "utf8");
const support = read("routes/support.tsx");
const profile = read("routes/profile.tsx");
const help = read("lib/help-copy.ts");
const NEW_TEXT = "Checking in so you know I'm thinking of you and staying on track.";

describe("R3-T1 truthful wording", () => {
  it("renames Share where I am to Check in with my person", () => {
    expect(support).not.toContain("Share where I am");
    expect(help).not.toContain("Share where I am");
    expect(support).toContain("Check in with my person");
    expect(help).toContain("Tap Check in with my person, or pick a GET HOME SAFE option.");
  });
  it("outgoing check-in text makes no location claim", () => {
    const m = support.match(/const text = "([^"]+)";/);
    expect(m?.[1]).toBe(NEW_TEXT);
    for (const bad of ["where I am", "location", "heading out", "I'm at"]) expect(m?.[1]).not.toContain(bad);
  });
  it("keeps share title, fallback chain and icon", () => {
    expect(support).toContain('title: "Checking in"');
    expect(support).toContain("smsHref(first.phone, text)");
    expect(support).toContain('window.location.href = "/profile"');
    expect(support).toContain("icon={Share2}");
  });
  it("drops unverifiable captions but keeps the items", () => {
    expect(support).not.toContain("2 min away");
    expect(support).not.toContain("24/7");
    expect(support).toContain('title: "Rideshare", to: "/leave"');
    expect(support).toContain('title: "Faith line", to: "/faith"');
  });
  it("removes display-only settings rows, keeps Plan", () => {
    expect(profile).not.toContain("Remind me later");
    expect(profile).not.toContain("8:00 PM");
    expect(profile).not.toContain('label: "Voice support"');
    expect(profile).toContain('{ icon: Crown, label: "Plan", value: androidPlus ? "Plus" : "Free" }');
  });
  it("help copy no longer mentions SHOW ME MORE OF", () => {
    expect(help).not.toContain("SHOW ME MORE OF");
  });
  it("crisis help line stays", () => {
    expect(support).toContain('"tel:988"');
    expect(support).toContain("Crisis help line");
  });
});
