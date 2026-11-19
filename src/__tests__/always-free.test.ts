import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { ALWAYS_FREE_ROUTES } from "@/lib/plus-features";

describe("always-free screens never use the Plus lock", () => {
  for (const name of ALWAYS_FREE_ROUTES) {
    it(name, () => {
      const path = `src/routes/${name}.tsx`;
      expect(existsSync(path)).toBe(true);
      const src = readFileSync(path, "utf8");
      expect(src).not.toMatch(/PlusGate|usePlusAccess|@\/lib\/access|\.\/access|lib\/access/);
    });
  }
});
