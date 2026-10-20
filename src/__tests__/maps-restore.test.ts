import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { fakeStorage } from "./helpers/storage";
import { purgeStoredQueryCache } from "@/lib/query-persist";

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe("old stored results (including Maps) are removed, never restored", () => {
  it("removes the whole legacy cache", () => {
    const m = fakeStorage({ "nsh.query-cache": '{"nearby":[{"name":"Old Cafe"}]}' });
    purgeStoredQueryCache();
    expect(m.has("nsh.query-cache")).toBe(false);
  });

  it("the app never restores stored results", () => {
    const src = readFileSync("src/routes/__root.tsx", "utf8");
    expect(src).not.toMatch(/persistQueryClientRestore|PersistQueryClientProvider/);
  });
});
