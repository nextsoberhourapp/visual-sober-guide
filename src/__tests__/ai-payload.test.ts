import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import {
  buildAdventuresRequest,
  buildAnimalsRequest,
  buildConfidenceChallengeRequest,
  buildConfidenceHelpRequest,
  buildGuideRequest,
  guideConversation,
  redactText,
  sanitizeAdventuresInput,
  sanitizeAnimalsInput,
  sanitizeChallengeInput,
  sanitizeGuideInput,
  sanitizeHelpInput,
  type GuideMsg,
} from "@/lib/ai-payload";
import { defaultProfile, type Profile } from "@/lib/profile";

/** Sentinel values that must never appear in any AI request body. */
const S = {
  name: "SENTINEL_NAME_Zorbak",
  photo: "data:image/png;base64,SENTINEL_PHOTO",
  contact: "SENTINEL_CONTACT_Quillon",
  phone: "555-867-5309",
  cause: "SENTINEL_CAUSE_text",
  typedTrigger: "SENTINEL_TYPED_TRIGGER",
  liked: "SENTINEL_LIKED_idea",
  rejected: "SENTINEL_REJECTED_idea",
  intimacy: "SENTINEL_INTIMACY_text",
  lat: 42.331427,
  lng: -83.045754,
  tradition: "Jewish",
};

const profile: Profile & Record<string, unknown> = {
  ...defaultProfile,
  name: S.name,
  photo: S.photo,
  mood: "low",
  cause: S.cause,
  spiritual: true,
  tradition: S.tradition,
  readingStyle: "poetic",
  triggers: ["Crowd", S.typedTrigger, "End of day"],
  liked: [S.liked],
  rejected: [S.rejected],
  contacts: [{ id: "c1", name: S.contact, role: "Sister", phone: S.phone }],
  // Extra local data that must never be pulled in.
  stories: [{ id: "s1", name: "SENTINEL_STORY", line: "x" }],
  wins: [{ at: 1, minutes: 60, title: "SENTINEL_WIN" }],
  savedSpots: ["SENTINEL_SPOT"],
  coords: { lat: S.lat, lng: S.lng },
};

function forbidden(body: unknown) {
  const json = JSON.stringify(body);
  for (const v of [
    S.name,
    S.photo,
    S.contact,
    S.phone,
    S.cause,
    S.typedTrigger,
    S.liked,
    S.rejected,
    S.intimacy,
    "SENTINEL_STORY",
    "SENTINEL_WIN",
    "SENTINEL_SPOT",
    String(S.lat),
    String(S.lng),
  ]) {
    expect(json, `leaked ${v}`).not.toContain(v);
  }
  for (const key of [
    "mood",
    "liked",
    "rejected",
    "cause",
    "intimacy",
    "seen",
    "contacts",
    "photo",
    "name",
    "lat",
    "lng",
  ]) {
    expect(json, `field ${key}`).not.toMatch(new RegExp(`"${key}":`));
  }
}

describe("AI payloads never include data the app shouldn't add", () => {
  it("activity ideas", () => {
    const body = buildAdventuresRequest(profile as Profile, { cat: "outside" });
    forbidden(body);
    expect(body.triggers).toEqual(["Crowd", "End of day"]);
    expect(body.faithTradition).toBeNull();
    expect(body.readingStyle).toBeNull();
  });

  it("animals", () => {
    const body = buildAnimalsRequest(profile as Profile, {
      pet: "dog",
      place: "home",
      vibe: "calm",
    });
    forbidden(body);
    expect(body.triggers).toEqual(["Crowd", "End of day"]);
  });

  it("dating & confidence (both calls)", () => {
    forbidden(buildConfidenceChallengeRequest("Flirt", profile as Profile));
    forbidden(buildConfidenceHelpRequest("say", profile as Profile));
  });

  it("free-text goal is replaced by a fixed option", () => {
    expect(buildConfidenceChallengeRequest(S.intimacy, profile as Profile).goal).toBe(
      "Talk to people",
    );
    expect(
      buildConfidenceChallengeRequest("Slow down and stay present sober", profile as Profile).goal,
    ).toBe("Slow down and stay present sober");
  });

  it("faith tradition and reading style only on the Faith & Quiet faith reading", () => {
    const faith = buildAdventuresRequest(profile as Profile, {
      faith: {
        tradition: S.tradition,
        intent: "encouragement",
        readingStyle: "poetic",
        moment: "craving",
      },
    });
    expect(faith.kind).toBe("faith-reading");
    expect(faith.faithTradition).toBe("Jewish");
    expect(faith.readingStyle).toBe("poetic");
    forbidden(faith);

    const secular = buildAdventuresRequest(profile as Profile, {
      secular: { intent: "help me reset", style: "plain", moment: "anxiety" },
    });
    expect(secular.faithTradition).toBeNull();
    expect(secular.readingStyle).toBeNull();

    const ideas = buildAdventuresRequest(profile as Profile, {});
    expect(ideas.faithTradition).toBeNull();
    expect(ideas.readingStyle).toBeNull();
  });

  it("typed tradition is dropped even on faith readings", () => {
    const faith = buildAdventuresRequest(profile as Profile, {
      faith: {
        tradition: "my own typed thing",
        intent: "encouragement",
        readingStyle: "verse",
        moment: null,
      },
    });
    expect(faith.faithTradition).toBeNull();
  });
});

describe("server accepts old payloads and strips removed fields", () => {
  const old = {
    mood: "low",
    energy: "med",
    body: "light",
    minutes: 15,
    budget: "cheap",
    social: "alone",
    mobility: "easy",
    spiritual: true,
    triggers: ["Crowd", S.typedTrigger],
    interests: ["outside"],
    liked: [S.liked],
    rejected: [S.rejected],
    cat: null,
    faithTradition: S.tradition,
    readingStyle: "verse",
    cause: S.cause,
    intimacy: S.intimacy,
    seen: [S.liked],
    name: S.name,
    lat: S.lat,
  };

  it("adventures", () => {
    const clean = sanitizeAdventuresInput(old);
    forbidden(clean);
    // No faith intent -> not a faith reading -> tradition dropped.
    expect(clean.faithTradition).toBeNull();
  });
  it("animals", () =>
    forbidden(sanitizeAnimalsInput({ ...old, pet: "cat", place: "out", vibe: "fun" })));
  it("confidence", () => {
    forbidden(
      sanitizeChallengeInput({
        goal: "Flirt",
        intimacy: S.intimacy,
        seen: [S.liked],
        profile: old,
      }),
    );
    forbidden(sanitizeHelpInput({ kind: "calm", profile: old }));
  });
  it("guide: longer histories are trimmed, not rejected", () => {
    const many = Array.from({ length: 20 }, (_, n) => ({
      role: n % 2 ? "assistant" : "user",
      content: `m${n}`,
    }));
    const out = sanitizeGuideInput({ messages: many });
    expect(out.messages.length).toBeLessThanOrEqual(3);
    expect(out.messages.at(-1)?.role).toBe("user");
  });
});

describe("Guide conversation shape", () => {
  const welcome: GuideMsg = { role: "assistant", content: "welcome" };
  it("first question is just [user]", () => {
    expect(
      guideConversation([welcome, { role: "user", content: "q1" }]).map((m) => m.role),
    ).toEqual(["user"]);
  });
  it("later questions are user / assistant / user", () => {
    const msgs: GuideMsg[] = [
      welcome,
      { role: "user", content: "q1" },
      { role: "assistant", content: "a1" },
      { role: "user", content: "q2" },
      { role: "assistant", content: "a2" },
      { role: "user", content: "q3" },
    ];
    const out = guideConversation(msgs);
    expect(out.map((m) => m.role)).toEqual(["user", "assistant", "user"]);
    expect(out.map((m) => m.content)).toEqual(["q2", "a2", "q3"]);
  });
  it("a failed or empty previous reply drops the previous exchange", () => {
    expect(
      guideConversation([
        { role: "user", content: "q1" },
        { role: "assistant", content: "offline", failed: true },
        { role: "user", content: "q2" },
      ]).map((m) => m.content),
    ).toEqual(["q2"]);
    expect(
      guideConversation([
        { role: "user", content: "q1" },
        { role: "assistant", content: "  " },
        { role: "user", content: "q2" },
      ]),
    ).toHaveLength(1);
  });
  it("always ends with user, never starts with assistant", () => {
    const out = guideConversation([
      { role: "user", content: "q" },
      { role: "assistant", content: "a" },
    ]);
    expect(out.at(-1)?.role).toBe("user");
    expect(out[0]?.role).toBe("user");
    expect(guideConversation([welcome])).toEqual([]);
  });
  it("only messages are sent, no profile or setup fields", () => {
    const body = buildGuideRequest([{ role: "user", content: "hi" }], []);
    expect(Object.keys(body)).toEqual(["messages"]);
    expect(Object.keys(body.messages[0]!)).toEqual(["role", "content"]);
  });
  it("redacts a copy and leaves the original untouched", () => {
    const msgs: GuideMsg[] = [{ role: "user", content: `call ${S.contact} at ${S.phone}` }];
    const body = buildGuideRequest(msgs, [S.contact]);
    expect(body.messages[0]!.content).toBe("call [removed] at [removed]");
    expect(msgs[0]!.content).toContain(S.contact);
  });
});

describe("redaction (risk reduction only)", () => {
  it("emails", () => {
    expect(redactText("mail me: jane.doe+x@example.co.uk now")).toBe("mail me: [removed] now");
  });
  it("phone numbers with 7+ digits", () => {
    expect(redactText("text +1 (313) 555-0199 ok")).toBe("text [removed] ok");
    expect(redactText("867-5309")).toBe("[removed]");
    expect(redactText("I have 3 kids and 12 dogs")).toBe("I have 3 kids and 12 dogs");
  });
  it("saved contact names, whole word, case-insensitive, unicode, min 3 letters", () => {
    expect(redactText("talked to JESS and jessica", ["Jess"])).toBe(
      "talked to [removed] and jessica",
    );
    expect(redactText("Zoë said hi", ["Zoë"])).toBe("[removed] said hi");
    expect(redactText("Al is here", ["Al"])).toBe("Al is here");
    expect(redactText("see Coach Mike", ["Coach Mike"])).toBe("see [removed]");
    expect(redactText("a+b (c) ok", ["a+b (c)"])).toBe("[removed] ok");
  });
  it("accepted false positives", () => {
    // A date run with enough digits looks like a phone number.
    expect(redactText("2026 10 16 12")).toBe("[removed]");
    // A contact named like a common word is removed everywhere.
    expect(redactText("I want to hope", ["Hope"])).toBe("I want to [removed]");
  });
  it("runs in linear-ish time on long input", () => {
    const long = "a".repeat(200_000) + " " + "1 ".repeat(50_000) + "@".repeat(10_000);
    const t = Date.now();
    redactText(long, ["Jess", "Coach Mike"]);
    expect(Date.now() - t).toBeLessThan(2000);
  });
});

describe("every AI call site uses the shared builder and the consent guard", () => {
  const sites: [string, string, string][] = [
    ["src/routes/pick.tsx", "askAi(", "buildAdventuresRequest("],
    ["src/routes/blueprint.tsx", "askAi(", "buildAdventuresRequest("],
    ["src/routes/game-plan.tsx", "askAi(", "buildAdventuresRequest("],
    ["src/components/MomentResult.tsx", "askAi(", "buildAdventuresRequest("],
    ["src/components/SpiritualFlow.tsx", "askAi(", "buildAdventuresRequest("],
    ["src/routes/animals.tsx", "askAi(", "buildAnimalsRequest("],
    ["src/routes/confidence.tsx", "askChallenge(", "buildConfidenceChallengeRequest("],
    ["src/routes/confidence.tsx", "askHelp(", "buildConfidenceHelpRequest("],
    ["src/routes/guide.tsx", "ask(", "buildGuideRequest("],
  ];
  for (const [file, call, builder] of sites) {
    it(`${file} ${call}`, () => {
      const src = readFileSync(file, "utf8");
      const calls = src.split(new RegExp(`(?<![\\w.])${call.replace("(", "\\(")}`)).slice(1);
      expect(calls.length).toBeGreaterThan(0);
      const parts = src.split(new RegExp(`(?<![\\w.])${call.replace("(", "\\(")}`));
      for (let n = 1; n < parts.length; n += 1) {
        const before = parts[n - 1]!.slice(-220);
        expect(before, `${file}: ${call} not inside withAiConsent`).toContain("withAiConsent(");
        expect(parts[n]!.slice(0, 120), `${file}: ${call} not using ${builder}`).toContain(builder);
      }
    });
  }

  it("no other file calls the AI server functions", () => {
    const out = execSync(
      'rg -l "generateAdventures|generateAnimalIdeas|generateConfidenceChallenge|confidenceQuickHelp|askGuide" src --glob "!src/__tests__/**" --glob "!src/lib/*.functions.ts"',
    )
      .toString()
      .trim()
      .split("\n")
      .sort();
    expect(out).toEqual(
      [
        "src/components/MomentResult.tsx",
        "src/components/SpiritualFlow.tsx",
        "src/routes/animals.tsx",
        "src/routes/blueprint.tsx",
        "src/routes/confidence.tsx",
        "src/routes/game-plan.tsx",
        "src/routes/guide.tsx",
        "src/routes/pick.tsx",
      ].sort(),
    );
  });

  it("server functions rebuild input through the sanitizers (no pass-through)", () => {
    for (const [file, fn] of [
      ["src/lib/adventures.functions.ts", "sanitizeAdventuresInput"],
      ["src/lib/animals.functions.ts", "sanitizeAnimalsInput"],
      ["src/lib/confidence.functions.ts", "sanitizeChallengeInput"],
      ["src/lib/confidence.functions.ts", "sanitizeHelpInput"],
      ["src/lib/guide.functions.ts", "sanitizeGuideInput"],
    ] as const) {
      const src = readFileSync(file, "utf8");
      expect(src).toContain(`.inputValidator((input`);
      expect(src).toContain(fn);
      expect(src).not.toMatch(/data\.(mood|liked|rejected|cause|intimacy|seen)\b/);
      expect(src).not.toContain(".passthrough(");
    }
  });
});
