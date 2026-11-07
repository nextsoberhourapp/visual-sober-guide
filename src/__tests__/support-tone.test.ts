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

  it("keeps the approved Straight Talk presentation and AI instruction unchanged", () => {
    expect(supportToneIntro("straight talk")).toBeNull();
    // Exact text Straight Talk sent before this branch; written out, not imported.
    expect(supportToneRule("straight talk")).toBe("Tone they asked for: straight talk. Match it.");
  });

  it("gentle is warm and polite, and never sounds like Straight Talk", () => {
    const rule = supportToneRule("gentle");
    for (const p of [
      "warm, patient, compassionate, polite, reassuring, and invitational",
      "please",
      "would you mind",
      "If you're comfortable",
      "take your time",
      "Never pressure",
    ]) {
      expect(rule).toContain(p);
    }
    expect(rule).not.toContain("STRAIGHT TALK");
    expect(rule).not.toContain("Tone they asked for");
    expect(rule).not.toBe(supportToneRule("straight talk"));
  });

  it("the four Moment styles each have a distinct, non-empty instruction", () => {
    const rules = ["gentle", "straight talk", "keep me distracted", "spiritual"].map((t) =>
      supportToneRule(t),
    );
    expect(new Set(rules).size).toBe(4);
    for (const r of rules) expect(r.length).toBeGreaterThan(0);
  });

  it("Quiet ('straight') sends its original live instruction exactly, never Straight Talk", () => {
    // Exact live text; written out, not imported.
    expect(supportToneRule("straight")).toBe("Tone they asked for: straight. Match it.");
    expect(supportToneRule("straight")).not.toBe(supportToneRule("straight talk"));
    expect(supportToneRule("straight")).not.toContain("SUPPORT STYLE");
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
    for (const v of ["invalid", "Straight Talk", "Gentle", " gentle", "straight "]) {
      expect(supportToneRule(v)).toBe("");
    }
  });

  it("the AI request takes all style text from supportToneRule", () => {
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
