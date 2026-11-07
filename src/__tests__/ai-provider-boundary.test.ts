/* eslint-disable-next-line @typescript-eslint/ban-ts-comment -- the server split module has no types */
// @ts-nocheck -- imports the server-side split module (`?tss-serverfn-split`), which has no types.
/**
 * Provider-boundary tests: run the real server-function validator + handler with the
 * gateway `fetch` mocked, then inspect the FINAL outbound request body sent to the AI
 * provider (not an intermediate sanitized object).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The paid-call limiter has its own tests (rate-limit.test.ts); here it always allows.
vi.mock("@/lib/rate-limit.server", async (orig) => ({
  ...(await orig<typeof import("@/lib/rate-limit.server")>()),
  checkRateLimit: async () => ({ ok: true }),
  checkRateLimitFor: async () => ({ ok: true }),
}));

import { runWithStartContext } from "@tanstack/start-storage-context";

/** Invoke a server function inside a minimal server-runtime context (real validator + handler). */
function call(fn: unknown, data: unknown): Promise<unknown> {
  return runWithStartContext(
    {
      getRouter: () => ({}) as never,
      request: new Request("http://localhost/_serverFn"),
      startOptions: {},
      contextAfterGlobalMiddlewares: {},
      executedRequestMiddlewares: new Set(),
      handlerType: "serverFn",
    },
    () => (fn as (o: unknown) => Promise<unknown>)({ data, method: "POST", context: {} }),
  );
}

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
        status: 400,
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
    const { generateAdventures_createServerFn_handler: generateAdventures } =
      await import("../lib/adventures.functions.ts?tss-serverfn-split");
    await call(generateAdventures, { kind: "ideas", ...base, ...legacy, ...unauthorizedFaith });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("secular reading: no faith-only fields", async () => {
    const { generateAdventures_createServerFn_handler: generateAdventures } =
      await import("../lib/adventures.functions.ts?tss-serverfn-split");
    await call(generateAdventures, {
      kind: "secular-reading",
      ...base,
      ...legacy,
      ...unauthorizedFaith,
      secularIntent: "help me reset",
      secularStyle: "plain",
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("missing request type: no faith-only fields", async () => {
    const { generateAdventures_createServerFn_handler: generateAdventures } =
      await import("../lib/adventures.functions.ts?tss-serverfn-split");
    await call(generateAdventures, { ...base, ...legacy, ...unauthorizedFaith });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("unknown request type: no faith-only fields", async () => {
    const { generateAdventures_createServerFn_handler: generateAdventures } =
      await import("../lib/adventures.functions.ts?tss-serverfn-split");
    await call(generateAdventures, {
      kind: "something-else",
      ...base,
      ...legacy,
      ...unauthorizedFaith,
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("valid Faith reading forwards only the approved Faith fields", async () => {
    const { generateAdventures_createServerFn_handler: generateAdventures } =
      await import("../lib/adventures.functions.ts?tss-serverfn-split");
    await call(generateAdventures, {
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
    const { generateAnimalIdeas_createServerFn_handler: generateAnimalIdeas } =
      await import("../lib/animals.functions.ts?tss-serverfn-split");
    await call(generateAnimalIdeas, {
      pet: "dog",
      place: "home",
      vibe: "calm",
      ...base,
      ...legacy,
      ...unauthorizedFaith,
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });
});

describe("Dating & Confidence — final provider body", () => {
  it("challenge: no intimacy text, seen list or other legacy fields", async () => {
    const { generateConfidenceChallenge_createServerFn_handler: generateConfidenceChallenge } =
      await import("../lib/confidence.functions.ts?tss-serverfn-split");
    await call(generateConfidenceChallenge, {
      goal: "Flirt",
      profile: { ...base, ...legacy },
      ...legacy,
      ...unauthorizedFaith,
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });

  it("quick help: no legacy fields", async () => {
    const { confidenceQuickHelp_createServerFn_handler: confidenceQuickHelp } =
      await import("../lib/confidence.functions.ts?tss-serverfn-split");
    await call(confidenceQuickHelp, {
      kind: "say",
      profile: { ...base, ...legacy },
      ...legacy,
      ...unauthorizedFaith,
    });
    const body = only();
    expectNoLegacy(body);
    expectNoFaith(body);
  });
});

describe("Guide — final provider body", () => {
  it("forwards only role/content, max 3 messages ending with user, no extra fields", async () => {
    const { askGuide_createServerFn_handler: askGuide } =
      await import("../lib/guide.functions.ts?tss-serverfn-split");
    await call(askGuide, {
      ...legacy,
      messages: [
        { role: "user", content: "old question one" },
        { role: "assistant", content: "old answer one" },
        { role: "user", content: "where is voice?", mood: L.mood },
        { role: "assistant", content: "On Profile." },
        { role: "user", content: "and support?", cause: L.cause },
      ],
    });
    const body = only();
    expectNoLegacy(body);
    const parsed = JSON.parse(body) as { messages: { role: string; content: string }[] };
    const convo = parsed.messages.filter((m) => m.role !== "system");
    expect(convo.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(body).not.toContain("old question one");
  });
});

describe("Fixed-choice fields per request type — final provider body", () => {
  const T = "SENTINEL_TAMPERED_free_text";
  const place = (v: string) => `Where they are right now: ${v}.`;
  const urge = (v: string) => `How strong the urge is: ${v}.`;
  const near = (v: string) => `Alcohol proximity: ${v}.`;
  /**
   * Expected style instructions, written out literally (never generated from the code
   * under test). Straight Talk must stay byte-for-byte the instruction it always sent.
   */
  const STYLE = {
    gentle: "SUPPORT STYLE — GENTLE",
    straightTalk: "Tone they asked for: straight talk. Match it.",
    distracted: "SUPPORT STYLE — KEEP ME DISTRACTED",
    spiritual: "SUPPORT STYLE — SPIRITUAL",
    // Quiet's original live instruction, byte-for-byte.
    quiet: "Tone they asked for: straight. Match it.",
  } as const;
  /** Anything that would mean a style instruction reached the provider. */
  const ANY_STYLE = ["SUPPORT STYLE", "Tone they asked for:", "Match it."];
  async function send(data: Record<string, unknown>): Promise<string> {
    const { generateAdventures_createServerFn_handler: generateAdventures } =
      await import("../lib/adventures.functions.ts?tss-serverfn-split");
    bodies.length = 0;
    await call(generateAdventures, { ...base, ...data });
    // The prompt is JSON-encoded in the body; decode so line checks match exactly.
    return JSON.stringify(JSON.parse(only()));
  }
  const injected = { place: "home alone", urge: "strong", alcoholNear: "no" };
  function expectNoMomentFields(body: string) {
    expect(body).not.toContain("Where they are right now:");
    expect(body).not.toContain("How strong the urge is:");
    expect(body).not.toContain("Alcohol proximity:");
  }
  function expectNoStyle(body: string) {
    for (const m of ANY_STYLE) expect(body).not.toContain(m);
  }
  /** Exactly the wanted style instruction is present, and no other style's. */
  function expectOnlyStyle(body: string, want: string) {
    expect(body).toContain(want);
    for (const s of Object.values(STYLE)) if (s !== want) expect(body).not.toContain(s);
    const headers = body.split("SUPPORT STYLE").length - 1;
    expect(headers).toBe(want.startsWith("SUPPORT STYLE") ? 1 : 0);
  }

  it("Moment: valid button values pass", async () => {
    const body = await send({
      kind: "ideas",
      place: "with friends who are drinking",
      urge: "very strong",
      alcoholNear: "someone is offering it to me",
      supportTone: "straight talk",
    });
    expect(body).toContain(place("with friends who are drinking"));
    expect(body).toContain(urge("very strong"));
    expect(body).toContain(near("someone is offering it to me"));
    expectOnlyStyle(body, STYLE.straightTalk);
  });

  it("Moment: each support style sends its own distinct instruction", async () => {
    const cases: [string, string][] = [
      ["gentle", STYLE.gentle],
      ["straight talk", STYLE.straightTalk],
      ["keep me distracted", STYLE.distracted],
      ["spiritual", STYLE.spiritual],
    ];
    for (const [tone, want] of cases) {
      expectOnlyStyle(await send({ kind: "ideas", supportTone: tone }), want);
    }
  });

  it("Straight Talk is unchanged: the exact original instruction, no new rule text", async () => {
    const body = await send({ kind: "ideas", supportTone: "straight talk" });
    expect(body).toContain("Tone they asked for: straight talk. Match it.");
    expect(body).not.toContain("SUPPORT STYLE");
  });

  it("Gentle reaches the provider as polite, invitational instructions, not Straight Talk", async () => {
    const body = await send({ kind: "ideas", supportTone: "gentle" });
    expectOnlyStyle(body, STYLE.gentle);
    for (const phrase of ["please", "would you mind", "If you're comfortable", "take your time"]) {
      expect(body).toContain(phrase);
    }
    expect(body).not.toContain("Tone they asked for: straight talk");
  });

  it("Moment: tampered values do not reach the provider", async () => {
    const body = await send({ kind: "ideas", place: T, urge: T, alcoholNear: T, supportTone: T });
    expect(body).not.toContain(T);
    expectNoMomentFields(body);
    expectNoStyle(body);
    const near1 = await send({ kind: "ideas", place: " home alone", supportTone: "Gentle" });
    expect(near1).not.toContain("Where they are right now:");
    expectNoStyle(near1);
    // Quiet's value and near-miss spellings are not Moment styles.
    for (const v of ["straight", "Straight Talk", " gentle", "gentle ", "STRAIGHT TALK"]) {
      expectNoStyle(await send({ kind: "ideas", supportTone: v }));
    }
  });

  it("Game Plan: only its own values pass", async () => {
    const ok = await send({
      kind: "ideas",
      cat: "gameday",
      social: "with people",
      place: "at a sports bar",
      alcoholNear: "a few people are drinking",
      supportTone: "keep me distracted",
    });
    expect(ok).toContain(place("at a sports bar"));
    expect(ok).toContain(near("a few people are drinking"));
    expectOnlyStyle(ok, STYLE.distracted);

    const bad = await send({
      kind: "ideas",
      cat: "gameday",
      social: T,
      place: "home alone",
      urge: "strong",
      alcoholNear: "no",
      supportTone: "gentle",
    });
    expect(bad).not.toContain(T);
    expectNoMomentFields(bad);
    expectNoStyle(bad);

    for (const v of ["straight talk", "spiritual", "straight"]) {
      expectNoStyle(await send({ kind: "ideas", cat: "gameday", supportTone: v }));
    }

    const tampered = await send({
      kind: "ideas",
      cat: "gameday",
      place: T,
      alcoholNear: T,
      supportTone: T,
    });
    expect(tampered).not.toContain(T);
    expectNoStyle(tampered);
  });

  it("Faith: only 'spiritual' passes; place/urge/alcoholNear dropped", async () => {
    const ok = await send({ kind: "faith-reading", supportTone: "spiritual", ...injected });
    expectOnlyStyle(ok, STYLE.spiritual);
    expectNoMomentFields(ok);
    for (const v of ["straight", "straight talk", "gentle", "keep me distracted", T]) {
      const b = await send({ kind: "faith-reading", supportTone: v, ...injected });
      expectNoStyle(b);
      expect(b).not.toContain(T);
      expectNoMomentFields(b);
    }
  });

  it("Quiet: only 'straight' passes and sends its original live instruction", async () => {
    const ok = await send({ kind: "secular-reading", supportTone: "straight", ...injected });
    expectOnlyStyle(ok, STYLE.quiet);
    expect(ok).not.toContain("Tone they asked for: straight talk");
    expectNoMomentFields(ok);
    for (const v of ["spiritual", "straight talk", "gentle", "keep me distracted", T]) {
      const b = await send({ kind: "secular-reading", supportTone: v, ...injected });
      expectNoStyle(b);
      expect(b).not.toContain(T);
      expectNoMomentFields(b);
    }
  });

  it("Missing / unknown kind: all four fields dropped, no faith-only fields", async () => {
    for (const k of [undefined, "SENTINEL_unknown_kind"]) {
      for (const tone of ["gentle", "straight talk", "straight", "spiritual"]) {
        const b = await send({
          ...(k ? { kind: k } : {}),
          supportTone: tone,
          ...injected,
          ...unauthorizedFaith,
        });
        expectNoStyle(b);
        expectNoMomentFields(b);
        expectNoFaith(b);
      }
    }
  });
});
