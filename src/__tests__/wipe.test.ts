import { describe, expect, it } from "vitest";
import { wipeEverything } from "@/lib/wipe";
import { AI_CONSENT_KEY } from "@/lib/ai-consent";

describe("Delete Everything", () => {
  it("removes nsh.ai-consent along with every other nsh.* key", () => {
    const m = new Map<string, string>([
      [AI_CONSENT_KEY, "yes"],
      ["nsh.profile", "{}"],
      ["nsh.wins", "[]"],
      ["other.app", "keep"],
    ]);
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: {
        get length() {
          return m.size;
        },
        key: (i: number) => [...m.keys()][i] ?? null,
        getItem: (k: string) => m.get(k) ?? null,
        setItem: (k: string, v: string) => void m.set(k, v),
        removeItem: (k: string) => void m.delete(k),
      },
    };
    wipeEverything();
    expect([...m.keys()]).toEqual(["other.app"]);
  });
});
