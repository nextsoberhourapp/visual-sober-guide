/**
 * Provider-boundary tests: run the real server-function validator + handler with the
 * gateway `fetch` mocked, then inspect the FINAL outbound request body sent to the AI
 * provider (not an intermediate sanitized object).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Run createServerFn chains in-process: the real inputValidator, then the real handler.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: (i: unknown) => unknown = (i) => i;
    const b = {
      inputValidator(fn: (i: unknown) => unknown) {
        validate = fn;
        return b;
      },
      middleware() {
        return b;
      },
      handler(fn: (ctx: { data: unknown }) => unknown) {
        return (opts: { data: unknown }) => fn({ data: validate(opts.data) });
      },
    };
    return b;
  },
}));

const bodies: string[] = [];

beforeEach(() => {
  bodies.length = 0;
  process.env["LOVABLE_API_KEY"] = "test-key";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input instanceof Request ? input.url : input);
      if (url.includes("ai.gateway.lovable.dev")) bodies.push(String(init?.body ?? ""));
      return new Response(JSON.stringify({ error: { message: "mocked" } }), {
        status: 500,
        headers: { "content-type": "application/json" },
      });
    }),
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const L = {
  mood: "SENTINEL_MOOD_blue",
  cause: "SENTINEL_CAUSE_breakup",
  intimacy: "SENTINEL_INTIMACY_text",
  liked: "SENTINEL_LIKED_idea",
  rejected: "SENTINEL_REJECTED_idea",
  seen: "SENTINEL_SEEN_card",
};
const legacy = {
  mood: L.mood,
  cause: L.cause,
  intimacy: L.intimacy,
  liked: [L.liked],
  rejected: [L.rejected],
  seen: [L.seen],
};
const unauthorizedFaith = {
  faithTradition: "Jewish",
  tradition: "Jewish",
  readingStyle: "poetic",
  faithMoment: "craving",
};
const base = {
  energy: "low",
  body: "seated",
  minutes: 30,
  budget: "free",
  social: "alone",
  mobility: "easy",
  spiritual: false,
  triggers: ["Stress"],
  interests: ["quiet"],
};

/** Markers that only appear in the prompt when faith-only fields were forwarded. */
const FAITH_MARKERS = ["Jewish", "Tanakh", "Reading style:", "poetic", "lyrical"];

function only(): string {
  expect(bodies.length).toBe(1);
  return bodies[0]!;
}
function expectNoLegacy(body: string) {
  for (const v of Object.values(L)) expect(body).not.toContain(v);
}
function expectNoFaith(body: string) {
  for (const m of FAITH_MARKERS) expect(body).not.toContain(m);
}

describe("Adventures — final provider body", () => {
  it("ideas request: no legacy fields, no mood, no faith-only fields", async () => {
    const { generateAdventures } = await import("@/lib/adventures.functions");
    await (generateAdventures as unknown as (o: unknown) => Promise<unknown>)({
      data: { kind: "ideas", ...base, ...legacy, ...unauthorizedFaith },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("secular reading: no faith-only fields", async () => {
    const { generateAdventures } = await import("@/lib/adventures.functions");
    await (generateAdventures as unknown as (o: unknown) => Promise<unknown>)({
      data: {
        kind: "secular-reading",
        ...base,
        ...legacy,
        ...unauthorizedFaith,
        secularIntent: "help me reset",
        secularStyle: "plain",
      },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("missing request type: no faith-only fields", async () => {
    const { generateAdventures } = await import("@/lib/adventures.functions");
    await (generateAdventures as unknown as (o: unknown) => Promise<unknown>)({
      data: { ...base, ...legacy, ...unauthorizedFaith },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("unknown request type: no faith-only fields", async () => {
    const { generateAdventures } = await import("@/lib/adventures.functions");
    await (generateAdventures as unknown as (o: unknown) => Promise<unknown>)({
      data: { kind: "something-else", ...base, ...legacy, ...unauthorizedFaith },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("valid Faith reading forwards only the approved Faith fields", async () => {
    const { generateAdventures } = await import("@/lib/adventures.functions");
    await (generateAdventures as unknown as (o: unknown) => Promise<unknown>)({
      data: {
        kind: "faith-reading",
        ...base,
        ...legacy,
        spiritual: true,
        faithTradition: "Jewish",
        faithIntent: "encouragement",
        readingStyle: "poetic",
        faithMoment: "craving",
        // not approved: must be dropped even on a faith request
        tradition: "SENTINEL_TRADITION_extra",
        secularIntent: "help me reset",
        secularStyle: "science",
      },
    });
    const body = only();
    expectNoLegacy(body);
    expect(body).toContain("Jewish");
    expect(body).toContain("Reading style:");
    expect(body).not.toContain("SENTINEL_TRADITION_extra");
  });
});

describe("Animals — final provider body", () => {
  it("no legacy fields and no mood", async () => {
    const { generateAnimalIdeas } = await import("@/lib/animals.functions");
    await (generateAnimalIdeas as unknown as (o: unknown) => Promise<unknown>)({
      data: { pet: "dog", place: "home", vibe: "calm", ...base, ...legacy, ...unauthorizedFaith },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });
});

describe("Dating & Confidence — final provider body", () => {
  it("challenge: no intimacy text, seen list or other legacy fields", async () => {
    const { generateConfidenceChallenge } = await import("@/lib/confidence.functions");
    await (generateConfidenceChallenge as unknown as (o: unknown) => Promise<unknown>)({
      data: { goal: "Flirt", profile: { ...base, ...legacy }, ...legacy, ...unauthorizedFaith },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("quick help: no legacy fields", async () => {
    const { confidenceQuickHelp } = await import("@/lib/confidence.functions");
    await (confidenceQuickHelp as unknown as (o: unknown) => Promise<unknown>)({
      data: { kind: "say", profile: { ...base, ...legacy }, ...legacy, ...unauthorizedFaith },
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });
});

describe("Guide — final provider body", () => {
  it("forwards only role/content, max 3 messages ending with user, no extra fields", async () => {
    const { askGuide } = await import("@/lib/guide.functions");
    await (askGuide as unknown as (o: unknown) => Promise<unknown>)({
      data: {
        ...legacy,
        messages: [
          { role: "user", content: "old question one" },
          { role: "assistant", content: "old answer one" },
          { role: "user", content: "where is voice?", mood: L.mood },
          { role: "assistant", content: "On Profile." },
          { role: "user", content: "and support?", cause: L.cause },
        ],
      },
    });
    const body = only();
    expectNoLegacy(body);
    const parsed = JSON.parse(body) as { messages: { role: string; content: string }[] };
    const convo = parsed.messages.filter((m) => m.role !== "system");
    expect(convo.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(body).not.toContain("old question one");
  });
});
