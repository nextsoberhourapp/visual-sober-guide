// @ts-nocheck -- imports the server-side split modules (`?tss-serverfn-split`), which have no types.
// Real limiter, real handlers: when the limiter cannot run, no paid provider is called.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runWithStartContext } from "@tanstack/start-storage-context";

const load = async () => {
  const all = {
    ...(await import("../lib/guide.functions.ts?tss-serverfn-split")),
    ...(await import("../lib/adventures.functions.ts?tss-serverfn-split")),
    ...(await import("../lib/animals.functions.ts?tss-serverfn-split")),
    ...(await import("../lib/confidence.functions.ts?tss-serverfn-split")),
    ...(await import("../lib/nearby.functions.ts?tss-serverfn-split")),
  };
  const out = {};
  for (const [k, v] of Object.entries(all)) out[k.replace("_createServerFn_handler", "")] = v;
  return out;
};

function call(fn: unknown, data: unknown): Promise<any> {
  return runWithStartContext(
    {
      getRouter: () => ({}) as never,
      request: new Request("http://localhost/_serverFn", {
        headers: { "cf-connecting-ip": "203.0.113.9" },
      }),
      startOptions: {},
      contextAfterGlobalMiddlewares: {},
      executedRequestMiddlewares: new Set(),
      handlerType: "serverFn",
    },
    () => (fn as (o: unknown) => Promise<unknown>)({ data, method: "POST", context: {} }),
  ).then((r: any) => (r && "result" in r ? r.result : r));
}

let fetchMock: ReturnType<typeof vi.fn>;
let logs: unknown[][];
beforeEach(() => {
  process.env["LOVABLE_API_KEY"] = "test-key";
  process.env["GOOGLE_MAPS_API_KEY"] = "maps-key";
  delete process.env["SESSION_SECRET"];
  fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  logs = [];
  vi.spyOn(console, "error").mockImplementation((...a: unknown[]) => {
    logs.push(a);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete process.env["GOOGLE_MAPS_API_KEY"];
});

describe("missing SESSION_SECRET fails closed for every paid call", () => {
  it("AI calls return unavailable and never reach the AI provider", async () => {
    const { askGuide, generateAdventures, generateAnimalIdeas, generateConfidenceChallenge, confidenceQuickHelp } = await load();
    const guide = await call(askGuide, { messages: [{ role: "user", content: "where is voice?" }] });
    expect(guide.error).toBe("unavailable");
    expect((await call(generateAdventures, {})).error).toBe("unavailable");
    expect((await call(generateAnimalIdeas, {})).error).toBe("unavailable");
    expect((await call(generateConfidenceChallenge, {})).error).toBe("unavailable");
    expect((await call(confidenceQuickHelp, {})).error).toBe("unavailable");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(logs.every((l) => l.length === 1 && l[0] === "RL_NO_SECRET")).toBe(true);
  });

  it("Maps calls return their existing error states and never reach Google", async () => {
    const { findNearby, getPlaceDetails } = await load();
    const s = await call(findNearby, { lat: 42.3, lng: -83.0, query: "park" });
    expect(s).toEqual({ status: "error", places: [] });
    const d = await call(getPlaceDetails, { id: "abc" });
    expect(d).toEqual({ status: "unavailable", place: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
