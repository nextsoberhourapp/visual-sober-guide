import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(resolve(__dirname, "..", p), "utf8");

describe("privacy wording", () => {
  it("You page no longer promises that nothing leaves the phone", () => {
    const src = read("routes/profile.tsx");
    expect(src).not.toMatch(/stays on this phone/);
    expect(src).not.toMatch(/Nothing is shared unless you tap/);
  });

  it("privacy page no longer says Delete everything clears the whole phone", () => {
    expect(read("routes/privacy.tsx")).not.toMatch(/It clears this phone\./);
  });
});

describe("timer retention wording", () => {
  it("states the approved daily-cleanup retention sentences", () => {
    const src = read("routes/privacy.tsx");
    expect(src).toContain(
      "A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup.",
    );
    expect(src).not.toMatch(/once they are 30 days old/);
  });
});

describe("full privacy policy wording", () => {
  const src = () => read("routes/privacy-policy.tsx");
  it("uses the daily-cleanup retention sentence and drops exact-30-day promises", () => {
    expect(src()).toContain("A daily cleanup process removes server timer records after 30 days. Records may remain until the next daily cleanup.");
    expect(src()).not.toMatch(/deleted automatically after 30 days/);
  });
  it("discloses Autoplay sending text to ElevenLabs", () => {
    expect(src()).toContain("so that text is sent to ElevenLabs without tapping Listen. You can turn Autoplay off in the You tab.");
  });
  it("Delete everything is limited to this app's data", () => {
    expect(src()).toContain("It doesn't remove other apps' data or anything else on your phone.");
    expect(src()).not.toMatch(/clears all app data on this phone/);
    expect(src()).toContain("It does not immediately remove server timer records.");
  });
  it("last updated is November 16, 2026", () => {
    expect(src()).toContain('LAST_UPDATED = "November 16, 2026"');
  });
  it("short page heading no longer implies sending only on tap", () => {
    const s = read("routes/privacy.tsx");
    expect(s).not.toMatch(/Sent only when you use a feature|what is sent when you tap/);
  });
});
