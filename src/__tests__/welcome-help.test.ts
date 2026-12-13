import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { shouldShowWelcome, hideWelcomeForever, showWelcomeAgain, clearLegacyWelcomeKey, _resetWelcomeLoadForTests } from "@/components/WelcomeSheet";
import { WELCOME_HIDDEN_KEY, LEGACY_WELCOME_SEEN_KEY, helpFaqs, helpSections, welcomeCopy } from "@/lib/help-copy";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }; };

describe("Welcome", () => {
  beforeEach(() => _resetWelcomeLoadForTests());
  it("shows on first open", () => {
    expect(shouldShowWelcome(mem(), "/", false)).toBe(true);
  });
  it("plain close saves nothing, so the next open shows it again", () => {
    const s = mem();
    expect(shouldShowWelcome(s, "/", false)).toBe(true);
    expect(s.getItem(WELCOME_HIDDEN_KEY)).toBeNull();
    expect(shouldShowWelcome(s, "/", false)).toBe(true);
  });
  it("only once per load", () => {
    expect(shouldShowWelcome(mem(), "/", true)).toBe(false);
  });
  it("Don't show this again hides it on later opens", () => {
    const s = mem();
    hideWelcomeForever(s);
    expect(s.getItem(WELCOME_HIDDEN_KEY)).toBe("1");
    expect(shouldShowWelcome(s, "/", false)).toBe(false);
  });
  it("Show the Welcome again clears the opt-out", () => {
    const s = mem();
    hideWelcomeForever(s);
    showWelcomeAgain(s);
    expect(shouldShowWelcome(s, "/")).toBe(true);
  });
  it("old seen key does not hide it", () => {
    const s = mem();
    s.setItem(LEGACY_WELCOME_SEEN_KEY, "1");
    expect(shouldShowWelcome(s, "/", false)).toBe(true);
    clearLegacyWelcomeKey(s);
    expect(s.getItem(LEGACY_WELCOME_SEEN_KEY)).toBeNull();
  });
  it("blocked storage still shows it", () => {
    const bad = { getItem: () => { throw new Error("x"); } };
    expect(shouldShowWelcome(bad, "/", false)).toBe(true);
  });
  it("does not show off the main tabs", () => {
    expect(shouldShowWelcome(mem(), "/pick")).toBe(false);
  });
  it("uses the approved label and hint", () => {
    expect(welcomeCopy.label).toBe("NEW");
    expect(welcomeCopy.helpHint).toContain("the main screens");
    expect(welcomeCopy.helpHint).not.toContain("any screen");
  });
  it("key is under nsh.* so Delete Everything clears it", () => {
    expect(WELCOME_HIDDEN_KEY.startsWith("nsh.")).toBe(true);
  });
});

describe("Welcome Call 988 and You wording", () => {
  const src = readFileSync("src/components/WelcomeSheet.tsx", "utf8");
  it("has a Call 988 link before the title, tall enough, with no onClick", () => {
    const i = src.indexOf('href="tel:988"');
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeLessThan(src.indexOf('id="welcome-title"'));
    const tag = src.slice(src.lastIndexOf("<a", i), src.indexOf(">", i) + 1);
    expect(tag).toContain("min-h-12");
    expect(tag).not.toContain("onClick");
    expect(welcomeCopy.call988).toBe("Call 988");
  });
  it("You tab uses the approved wording", () => {
    expect(welcomeCopy.tabs.find((t) => t.name === "You")?.text).toBe(
      "Fill out your profile for a more personalized experience: your name, trusted contacts, preferences, voice and privacy.",
    );
  });
});

describe("Help", () => {
  const all = JSON.stringify([helpSections, helpFaqs]);
  it("drops unapproved lines", () => {
    expect(all).not.toContain("Remind me later");
    expect(all).not.toContain("Go Plus");
    expect(all).not.toContain("Where is my information kept");
  });
  it("? is on exactly the four main tabs", () => {
    for (const f of ["activities", "support", "profile"]) expect(readFileSync(`src/routes/${f}.tsx`, "utf8")).toMatch(/<TopBar title="[^"]+" help \/>/);
    expect(readFileSync("src/routes/index.tsx", "utf8")).toContain("<HelpButton />");
    expect(readFileSync("src/routes/pick.tsx", "utf8")).not.toMatch(/HelpButton|TopBar[^>]* help/);
  });
});

describe("Help emergency wording", () => {
  const S = "For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.).";
  it("uses the approved sentence in the intro and crisis FAQ", () => {
    const faq = helpFaqs.find((f) => f.q === "Is Next Sober Hour a crisis service?")!;
    expect(faq.a).toContain(S);
    expect(faq.a).not.toContain("In an emergency call 911 or 988.");
    const page = readFileSync("src/routes/help.tsx", "utf8");
    expect(page).toContain(S);
    expect(page).not.toContain("In an emergency call 911 or 988.");
  });
});

describe("Medical disclaimer emergency wording", () => {
  it("uses the approved 911/988 sentence", () => {
    const src = readFileSync("src/components/visual.tsx", "utf8").replace(/\s+/g, " ");
    expect(src).toContain("talk to a doctor first. For immediate danger or a medical emergency, call 911. For suicide, mental health, or emotional crisis support, call or text 988 (U.S.). Next Sober Hour is support, not medical advice, therapy, or a crisis service.");
    expect(src).not.toContain("In an emergency call 911 or 988");
  });
});
