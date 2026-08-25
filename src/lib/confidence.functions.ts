import { createServerFn } from "@tanstack/react-start";
import { NoObjectGeneratedError, Output, streamText } from "ai";
import { z } from "zod";

const Profile = z.object({
  energy: z.string().default("med"),
  body: z.string().default("light"),
  social: z.string().default("alone"),
  minutes: z.number().default(15),
  triggers: z.array(z.string().max(40)).max(8).default([]),
  interests: z.array(z.string().max(24)).max(12).default([]),
});

const ChallengeInput = z.object({
  goal: z.string().min(2).max(60),
  intimacy: z.string().max(60).nullable().default(null),
  seen: z.array(z.string().max(80)).max(10).default([]),
  profile: Profile,
});

const HelpInput = z.object({
  kind: z.enum(["say", "join", "flirt", "awkward", "calm"]),
  profile: Profile,
});

const ChallengeSchema = z.object({
  title: z.string(),
  opener: z.string(),
  challenge: z.string(),
  why: z.string(),
  minutes: z.number(),
});

const HelpSchema = z.object({ lines: z.array(z.string()) });

const socialRule: Record<string, string> = {
  alone:
    "They lean introverted or socially anxious. Start low-exposure: one person, short exchange, easy exit. Never crowds or performing.",
  people:
    "They are comfortable around people. It is fine to aim bigger: a group, a room, a dance floor.",
};

const bodyRule: Record<string, string> = {
  seated: "Must work sitting down. No standing around, no dancing on feet, no stamina.",
  light: "Gentle movement only: standing, walking over, swaying. No workout.",
  athletic: "Physical is welcome: dancing, moving, being active is fine.",
};

const baseRules = [
  "You help sober adults rebuild real confidence in social, flirty and romantic situations",
  "where alcohol or drugs used to do that job for them.",
  "Tone: modern, adult, direct, warm, a little playful. Never clinical, never preachy, never parental.",
  "VOICE: short sentences, present tense, right now. This hour only — no forever, no journey,",
  "no streaks or day counts, no 'keep going' pep talk.",

  "",
  "HARD BANS:",
  "- No pickup lines, negging, scripts that manipulate, or anything cheesy.",
  "- No affirmations ('you are enough'), no mantras, no 'love yourself first'.",
  "- No therapy homework, no worksheets, no rating feelings, no journaling prompts, no gratitude lists.",
  "- No lectures about alcohol, relapse, willpower, recovery stages or statistics.",
  "- Never suggest non-alcoholic beer, wine or spirits, or a drink that mimics one.",
  "- Nothing explicit. Intimacy content stays tasteful, respectful and consent-first.",
  "- No named businesses, events, prices or addresses.",
  "",
  "ALWAYS:",
  "- Consent first: read the other person, ask, accept a no gracefully, no pressure.",
  "- Give something they can actually DO or SAY in the next few minutes.",
  "- Plain short words. Real sentences a normal adult would say out loud.",
].join("\n");

export const generateConfidenceChallenge = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ChallengeInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { challenge: null, error: "unavailable" as const };

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(key, undefined, {
      structuredOutputs: true,
    });

    const p = data.profile;
    const system = [
      baseRules,
      "",
      "TASK: one small sober confidence challenge for the thing drinking used to do for them.",
      "Fields:",
      "- title: 2-5 plain words for what they DO. Under 30 characters. Starts with a verb when possible.",
      "- opener: the exact words to say first, in quotes-worthy plain speech. If the goal is not about talking,",
      "  make it the first physical move instead. Never cheesy, never a pickup line.",
      "- challenge: one sentence, one small doable dare with a clear finish line.",
      "- why: under 12 easy words on why this builds the real thing, no therapy words.",
      "- minutes: fits the time they have.",
      "Name what alcohol used to do for them once, plainly, with zero shame — inside `why` or `challenge`.",
    ].join("\n");

    const prompt = [
      `What drinking or using helped them do: ${data.goal}.`,
      data.intimacy ? `Intimacy focus: ${data.intimacy}. Keep it tasteful and consent-focused.` : "",
      `Time available: ${p.minutes} minutes. Energy: ${p.energy}.`,
      `Social comfort: ${p.social}. ${socialRule[p.social] ?? ""}`,
      `Body and movement: ${p.body}. ${bodyRule[p.body] ?? ""}`,
      p.triggers.length ? `Avoid settings tied to these triggers: ${p.triggers.join(", ")}.` : "",
      p.interests.length ? `Things they are into: ${p.interests.join(", ")}.` : "",
      data.seen.length ? `Already suggested, do something clearly different: ${data.seen.join("; ")}.` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = streamText({
        model: gateway("google/gemini-3.6-flash"),
        system,
        prompt,
        temperature: 1,
        output: Output.object({ schema: ChallengeSchema }),
      });
      const out = await result.output;
      return {
        challenge: {
          ...out,
          minutes: out.minutes > 0 ? Math.min(out.minutes, 60) : p.minutes,
          id: `cc-${Date.now()}`,
        },
        error: null,
      };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        return { challenge: null, error: "unavailable" as const };
      }
      const message = error instanceof Error ? error.message : "";
      if (message.includes("429")) return { challenge: null, error: "busy" as const };
      if (message.includes("402")) return { challenge: null, error: "credits" as const };
      console.error(
        `generateConfidenceChallenge failed: ${error instanceof Error ? error.name : "unknown"}`,
      );
      return { challenge: null, error: "unavailable" as const };
    }
  });

const helpTask: Record<z.infer<typeof HelpInput>["kind"], string> = {
  say: "They don't know what to say. Give one opener they can say word for word, plus what to say next.",
  join: "They want to join a conversation already happening. Give the move and the line.",
  flirt:
    "They want to show interest respectfully. Natural, warm, no lines, reads the other person, easy for either side to step back.",
  awkward:
    "They feel awkward and self-conscious sober. Give one physical reset and one thing to do with their attention or hands.",
  calm: "They feel nervous or wound up. Give one slow breath cue and one small grounding move they can do in the room.",
};

export const confidenceQuickHelp = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => HelpInput.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { lines: [], error: "unavailable" as const };

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(key, undefined, {
      structuredOutputs: true,
    });

    const p = data.profile;
    const system = [
      baseRules,
      "",
      "TASK: 2 or 3 lines they can use in the next minute. Each line under 18 words.",
      "Put anything they should say out loud in double quotes. No numbering, no preamble, no sign-off.",
      helpTask[data.kind],
    ].join("\n");

    const prompt = [
      `Social comfort: ${p.social}. ${socialRule[p.social] ?? ""}`,
      `Energy: ${p.energy}. Body and movement: ${p.body}. ${bodyRule[p.body] ?? ""}`,
      p.triggers.length ? `Triggers to respect: ${p.triggers.join(", ")}.` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = streamText({
        model: gateway("google/gemini-3.6-flash"),
        system,
        prompt,
        temperature: 1,
        output: Output.object({ schema: HelpSchema }),
      });
      const out = await result.output;
      return { lines: out.lines.slice(0, 3), error: null };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        return { lines: [], error: "unavailable" as const };
      }
      const message = error instanceof Error ? error.message : "";
      if (message.includes("429")) return { lines: [], error: "busy" as const };
      if (message.includes("402")) return { lines: [], error: "credits" as const };
      console.error(
        `confidenceQuickHelp failed: ${error instanceof Error ? error.name : "unknown"}`,
      );
      return { lines: [], error: "unavailable" as const };
    }
  });
