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
