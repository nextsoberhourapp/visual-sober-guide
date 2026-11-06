import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { supportToneIntro, supportToneRule } from "@/lib/support-tone";

describe("Moment support tone choices", () => {
  it("gentle invites rather than commands", () => {
    const intro = supportToneIntro("gentle")!;
    expect(intro).toContain("Would you like");
    expect(intro).toContain("Please");
    const rule = supportToneRule("gentle");
    expect(rule).toContain("invitational");
  });

  it("keeps the direct Straight Talk presentation unchanged", () => {
    expect(supportToneIntro("straight talk")).toBeNull();
    expect(supportToneRule("straight talk")).toContain("direct");
  });

  it("distracted is energetic and activity-focused", () => {
    expect(supportToneIntro("keep me distracted")).toContain("change the channel");
    const rule = supportToneRule("keep me distracted");
    expect(rule).toContain("absorbing");
    expect(rule).toContain("immediately");
  });

  it("spiritual keeps the separate faith flow and approved sources", () => {
    expect(supportToneIntro("spiritual")).toBeNull();
    expect(supportToneRule("spiritual")).toContain("approved candidate list");
  });

  it("unknown or missing tone does not introduce unrequested copy", () => {
    expect(supportToneIntro(null)).toBeNull();
    expect(supportToneIntro("invalid")).toBeNull();
    expect(supportToneRule(null)).toBe("");
  });

  it("AI uses explicit style rules, not generic match instruction", () => {
    const src = readFileSync("src/lib/adventures.functions.ts", "utf8");
    expect(src).toContain("supportToneRule(data.supportTone)");
    expect(src).not.toContain("Match it.");
  });

  it("the moment screen shows and speaks the selected introduction", () => {
    const src = readFileSync("src/components/MomentResult.tsx", "utf8");
    expect(src).toContain("supportToneIntro(answers.tone)");
    expect(src).toContain("{toneIntro}");
    expect(src).toContain("text={[toneIntro, current.title, current.why, firstMove]");
    expect(src).toContain('answers.tone === "spiritual"');
  });
});
