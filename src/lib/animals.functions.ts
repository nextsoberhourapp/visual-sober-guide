import { createServerFn } from "@tanstack/react-start";
import { checkRateLimit } from "./rate-limit.server";
import { NoObjectGeneratedError, Output, streamText } from "ai";
import { z } from "zod";
import { sanitizeAnimalsInput, type AnimalsRequest } from "./ai-payload";

const Schema = z.object({
  adventures: z.array(
    z.object({
      title: z.string(),
      why: z.string(),
      firstStep: z.string(),
      where: z.enum(["home", "out"]),
      minutes: z.number(),
    }),
  ),
});

const bodyRule: Record<string, string> = {
  seated: "Can be done sitting down. No standing, no stairs, no stamina needed.",
  light: "Gentle movement only: short walk, standing, hands busy.",
  athletic: "Physical is welcome: walking distance, effort, energy.",
};

export const generateAnimalIdeas = createServerFn({ method: "POST" })
  // Removed legacy fields (mood, liked, rejected) are accepted and dropped by the sanitizer.
  .inputValidator((input: AnimalsRequest) => sanitizeAnimalsInput(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { adventures: [], error: "unavailable" as const };
    const rl = await checkRateLimit("ai");
    if (!rl.ok) {
      return rl.reason === "limited"
        ? { adventures: [], error: "busy" as const }
        : { adventures: [], error: "unavailable" as const };
    }

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(key, undefined, {
      structuredOutputs: true,
    });

    const system = [
      "You invent small animal-related activities for an adult who wants to get through the next",
      "few minutes without drinking alcohol. Animals bring them comfort, joy or distraction.",
      "Tone: supportive, calm, modern, direct, warm, never preachy, never childish, never clinical.",
      "VOICE: short sentences, present tense, right now. This hour only — no forever, no journey,",
      "no streaks or day counts, no 'keep going' pep talk.",

      "Rules:",
      "- Never mention alcohol, bars, drinking, sobriety statistics, relapse or willpower.",
      "- Every idea must involve animals or pets: their own pet, other people's pets, shelters, wildlife, farms, aquariums, zoos, sanctuaries, animal art, animal photography or volunteering.",
      "- Every idea must be startable within 60 seconds from where they are.",
      "- Fit the stated time, body level, budget and whether they want to stay home or go out.",
      "- Be specific and fun. No generic 'spend time with animals'.",
      "- title: max 5 words. why: one short line about how it helps right now. firstStep: one concrete action.",
      "- Never suggest anything unsafe for an animal.",
      "- Return exactly 5 ideas, all different from each other.",
    ].join("\n");

    const prompt = [
      data.pet === "none"
        ? "They do not have a pet, so suggest public places, volunteering, events, wildlife and animal outings, never 'your dog'."
        : `They have a pet: ${data.pet}. Personalize around that animal.`,
      data.place === "home"
        ? "They want to stay home."
        : data.place === "out"
          ? "They want to go out."
          : "Home or out, either is fine.",
      `Vibe they want: ${data.vibe}.`,
      `Time available: ${data.minutes} minutes. Budget: ${data.budget}.`,
      `Energy: ${data.energy}. Body and movement: ${data.body}. ${bodyRule[data.body] ?? ""}`,
      `Alone or with people: ${data.social}. Mobility: ${data.mobility}.`,
      data.interests.length ? `Things they are into: ${data.interests.join(", ")}.` : "",
      data.triggers.length ? `Avoid these settings: ${data.triggers.join(", ")}.` : "",
      "Give 5 fresh animal ideas.",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = streamText({
        model: gateway("google/gemini-3.6-flash"),
        system,
        prompt,
        temperature: 1,
        output: Output.object({ schema: Schema }),
      });

      const out = await result.output;
      return {
        adventures: out.adventures.slice(0, 5).map((a, i) => ({
          ...a,
          id: `animal-${Date.now()}-${i}`,
        })),
        error: null,
      };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        console.error("generateAnimalIdeas: no object");
        return { adventures: [], error: "unavailable" as const };
      }
      const message = error instanceof Error ? error.message : "";
      if (message.includes("429")) return { adventures: [], error: "busy" as const };
      if (message.includes("402")) return { adventures: [], error: "credits" as const };
      console.error(`generateAnimalIdeas failed: ${error instanceof Error ? error.name : "unknown"}`);
      return { adventures: [], error: "unavailable" as const };
    }
  });
