import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { shouldShowWelcome, markWelcomeSeen } from "@/components/WelcomeSheet";
import { WELCOME_SEEN_KEY, helpFaqs, helpSections, welcomeCopy } from "@/lib/help-copy";

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe("Welcome", () => {
  it("shows once on a main tab, then never again", () => {
    const s = mem();
    expect(shouldShowWelcome(s, "/")).toBe(true);
    markWelcomeSeen(s);
    expect(s.getItem(WELCOME_SEEN_KEY)).toBe("1");
    expect(shouldShowWelcome(s, "/")).toBe(false);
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
    expect(WELCOME_SEEN_KEY.startsWith("nsh.")).toBe(true);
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
